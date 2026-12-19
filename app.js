/* ==========================================================
   무학 · AI·에듀테크 활용 약속 앱 로직 (순수 JavaScript)
   - 이름·서명·진행 상황은 어디에도 저장하거나 전송하지 않습니다.
   - 모든 글자·그림·약속 내용은 data.js에서 불러옵니다.
   ========================================================== */

(function () {
  "use strict";

  // 메모리 전용 상태 (새로고침·종료 시 자동 초기화)
  const state = {
    currentScreen: "start",
    currentValueIndex: 0,
    soundOn: true,
    earned: new Set(), // 획득한 value.id 집합
    checkedMap: {}, // { [valueId]: [bool, bool, bool] }
    hasSignature: false,
    isDrawing: false,
    audioCtx: null,
    badgeTimer: null,
    comicTimer: null,
    comicAudio: null,
    comicAdvanceTimeout: null,
    comicCutHandler: null,
    comicPreviewMode: false,
    missionPreviewMode: false,
    certPreviewMode: false,
    certPreviewBackup: null
  };

  // DOM 단축
  const $ = (id) => document.getElementById(id);

  // 오늘 날짜 한국어 포맷
  function getTodayLabel() {
    const now = new Date();
    return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
  }

  // 템플릿 문구 치환 ({schoolName}, {promiseName})
  function formatTemplate(str) {
    return String(str || "")
      .replace(/\{schoolName\}/g, APP_DATA.schoolName)
      .replace(/\{promiseName\}/g, APP_DATA.promiseName);
  }

  // 가치에 만화/미션이 채워져 있는지 확인
  function hasComic(value) {
    return Boolean(value.comic && Array.isArray(value.comic.images) && value.comic.images.length > 0);
  }
  function hasMission(value) {
    return Boolean(value.mission);
  }

  // Web Audio 효과음 (외부 파일·서버 없이 즉시 생성)
  function playTone(freq, duration, type = "square", gainVal = 0.08, delay = 0) {
    if (!state.soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!state.audioCtx) state.audioCtx = new AudioCtx();
      if (state.audioCtx.state === "suspended") state.audioCtx.resume();

      const now = state.audioCtx.currentTime + delay;
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {
      // 오디오 미지원 환경 무시
    }
  }

  function sfxClick() {
    playTone(587.33, 0.08, "triangle", 0.08);
  }
  function sfxCheck() {
    playTone(523.25, 0.07, "sine", 0.08, 0);
    playTone(783.99, 0.11, "sine", 0.08, 0.06);
  }
  function sfxLoadingTick(step) {
    playTone(330 + step * 55, 0.06, "square", 0.04);
  }
  function sfxFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => playTone(f, 0.22, "triangle", 0.1, i * 0.09));
  }

  // 교표 슬롯 렌더링
  function renderEmblem(containerEl, aiLabelEl) {
    containerEl.innerHTML = "";
    const emb = APP_DATA.schoolEmblem;
    if (emb && emb.image) {
      const img = document.createElement("img");
      img.src = emb.image;
      img.alt = `${APP_DATA.schoolName} 교표`;
      containerEl.appendChild(img);
      if (aiLabelEl) aiLabelEl.hidden = !emb.isAiGenerated;
    } else {
      containerEl.textContent = (emb && emb.label) || "교표";
      if (aiLabelEl) aiLabelEl.hidden = true;
    }
  }

  // 배지 슬롯 렌더링 (미획득 시 흑백 처리)
  function fillBadgeSlot(el, value, isEarned, aiLabelEl) {
    el.innerHTML = "";
    el.classList.remove("is-earned", "is-unearned", "has-image");
    el.style.backgroundColor = "";

    if (isEarned) {
      el.classList.add("is-earned");
      el.style.backgroundColor = value.headerBg;
    } else {
      el.classList.add("is-unearned");
    }

    if (value.badge && value.badge.image) {
      const img = document.createElement("img");
      img.src = value.badge.image;
      img.alt = `${value.name} 배지`;
      img.addEventListener("error", () => {
        el.classList.remove("has-image");
        el.innerHTML = value.name;
        if (aiLabelEl) aiLabelEl.hidden = true;
      });
      el.classList.add("has-image");
      el.appendChild(img);
      if (aiLabelEl) aiLabelEl.hidden = !value.badge.isAiGenerated;
    } else {
      el.textContent = value.name;
      if (aiLabelEl) aiLabelEl.hidden = true;
    }
  }

  // 소리 버튼 UI 동기화 (맨 위 전체 버튼 1개)
  function syncSoundButtons() {
    const globalBtn = $("btn-global-sound");
    if (!globalBtn) return;
    globalBtn.textContent = state.soundOn ? "소리 켜짐" : "소리 꺼짐";
    globalBtn.setAttribute("aria-pressed", String(state.soundOn));
  }

  // 화면 전환
  function showScreen(name) {
    if (name !== "comic") stopComicPlayback();
    if (state.currentScreen === "certificate" && name !== "certificate" && state.certPreviewMode) {
      exitCertPreview();
    }
    state.currentScreen = name;
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = $(`screen-${name}`);
    if (target) target.classList.add("active");

    // 하단 작업 표시줄은 시작·다짐서·스티커·모아보기 화면(및 모아보기 재생)을 제외한 화면에서 표시
    const hideTaskbar =
      name === "start" ||
      name === "certificate" ||
      name === "stickers" ||
      name === "comics" ||
      name === "missions" ||
      (name === "comic" && state.comicPreviewMode) ||
      (name === "mission" && state.missionPreviewMode);
    $("taskbar").hidden = hideTaskbar;

    if (name === "hub") renderHub();
    if (name === "certificate") renderCertificate();
    if (name === "stickers") renderStickers();
    if (name === "comics") renderComicsCollection();
    if (name === "missions") renderMissionsCollection();
    renderTaskbar();
  }

  // 단계 탭 표시 (만화 → 설명 → 미션 → 약속)
  function renderStepTabs(containerEl, activeKey, value) {
    const steps = [
      { key: "comic", label: "1.만화", enabled: hasComic(value) },
      { key: "explain", label: "2.설명", enabled: true },
      { key: "mission", label: "3.미션", enabled: hasMission(value) },
      { key: "pledge", label: "4.약속", enabled: true }
    ];
    containerEl.innerHTML = "";
    steps.forEach((st) => {
      const span = document.createElement("span");
      span.className = "step-tab";
      if (st.key === activeKey) span.classList.add("is-active");
      else if (!st.enabled) span.classList.add("is-skipped");
      span.textContent = st.enabled ? st.label : `${st.label}(추후)`;
      containerEl.appendChild(span);
    });
  }

  // 가치 들어가기 (만화가 비어 있으면 설명부터 시작!)
  function enterValue(index) {
    state.comicPreviewMode = false;
    state.missionPreviewMode = false;
    state.currentValueIndex = index;
    const value = APP_DATA.values[index];
    if (hasComic(value)) {
      renderComic(value, false);
      showScreen("comic");
    } else {
      renderExplain(value);
      showScreen("explain");
    }
  }

  // 1. 시작 화면 초기 텍스트 반영
  function initStartScreen() {
    document.title = `${APP_DATA.schoolName} · ${APP_DATA.promiseName}`;
    $("guideline-top-banner").textContent = APP_DATA.guidelineCredit;
    $("start-win-title").textContent = `${APP_DATA.schoolName} · ${APP_DATA.appSubtitle}`;
    $("start-school-tag").textContent = APP_DATA.schoolName;
    $("start-main-title").textContent = APP_DATA.promiseName;
    $("start-lead-text").textContent = APP_DATA.startLead;
    $("start-privacy-note").textContent = APP_DATA.privacyNote;
    const bgCreditEl = $("start-bg-credit");
    if (bgCreditEl) bgCreditEl.textContent = APP_DATA.bgCredit || "배경 그림: 생성형 AI로 제작";

    renderEmblem($("start-emblem-slot"), $("start-emblem-ai"));

    const row = $("start-value-row");
    row.innerHTML = "";
    APP_DATA.values.forEach((v) => {
      const chip = document.createElement("div");
      chip.className = `mini-value-chip ${v.themeClass}`;
      chip.textContent = `${v.num} ${v.name}`;
      row.appendChild(chip);
    });

    syncSoundButtons();
  }

  // 2. 바탕화면 (5대 핵심 가치 앨범)
  function renderHub() {
    $("hub-win-title").textContent = `${APP_DATA.schoolName} · 내 데뷔 앨범 (5대 핵심 가치)`;
    const count = state.earned.size;
    const total = APP_DATA.values.length;
    const pct = Math.round((count / total) * 100);

    $("hub-progress-text").textContent = `모은 배지 ${count} / ${total}`;
    $("hub-progress-bar").style.width = `${pct}%`;
    $("hub-bar-caption").textContent = count === total ? "데뷔 준비 완료! 100%" : `데뷔 준비 중 · ${pct}%`;

    const certBtn = $("btn-open-cert");
    certBtn.disabled = count < total;
    certBtn.textContent = count === total ? "★ 다짐서 만들기!" : `다짐서 만들기 (${count}/${total})`;

    $("hub-guide-text").textContent =
      count === total
        ? "배지 5개를 모두 모았어요! 오른쪽 '다짐서 만들기'를 눌러 임명장을 완성하세요."
        : "아래 폴더를 눌러 5대 핵심 가치 배지를 모두 모아 보세요!";

    const grid = $("album-grid");
    grid.innerHTML = "";
    APP_DATA.values.forEach((v, idx) => {
      const isEarned = state.earned.has(v.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `value-card ${isEarned ? "is-earned" : "is-unearned"}`;
      if (isEarned) card.style.backgroundColor = v.softBg;
      if (v.spotPos) {
        card.style.left = v.spotPos.left;
        card.style.top = v.spotPos.top;
      }

      const num = document.createElement("div");
      num.className = "value-card-num";
      num.textContent = `FOLDER ${v.num}`;

      const badgeSlot = document.createElement("div");
      badgeSlot.className = "badge-slot badge-slot-md";
      const aiNote = document.createElement("p");
      aiNote.className = "ai-credit";
      aiNote.textContent = APP_DATA.badgeCredit || "배지 그림: 생성형 AI로 제작";
      fillBadgeSlot(badgeSlot, v, isEarned, aiNote);

      const title = document.createElement("div");
      title.className = "value-card-name";
      title.textContent = v.name;

      const status = document.createElement("div");
      status.className = "value-card-status";
      status.textContent = isEarned ? "✓ 획득 완료" : "들어가기 ▶";

      card.appendChild(num);
      card.appendChild(badgeSlot);
      if (!aiNote.hidden) card.appendChild(aiNote);
      card.appendChild(title);
      card.appendChild(status);

      card.addEventListener("click", () => {
        sfxClick();
        enterValue(idx);
      });
      grid.appendChild(card);
    });
  }

  // 3. 4컷 만화 화면 (음성 켜짐: 컷별 WAV 재생 후 다음 컷 / 소리 꺼짐: 6초 후 다음 컷)
  const COMIC_CUT_MS = 6000;
  const COMIC_AFTER_AUDIO_MS = 450;

  function stopComicPlayback() {
    if (state.comicTimer) {
      clearInterval(state.comicTimer);
      state.comicTimer = null;
    }
    if (state.comicAdvanceTimeout) {
      clearTimeout(state.comicAdvanceTimeout);
      state.comicAdvanceTimeout = null;
    }
    if (state.comicAudio) {
      try {
        state.comicAudio.pause();
        state.comicAudio.currentTime = 0;
        state.comicAudio.onended = null;
        state.comicAudio.onerror = null;
      } catch (_) {}
      state.comicAudio = null;
    }
    state.comicCutHandler = null;
  }

  function renderComic(value, previewMode = false) {
    stopComicPlayback();
    state.comicPreviewMode = Boolean(previewMode);

    const header = $("comic-header");
    header.className = `window-header ${value.themeClass}`;
    header.style.backgroundColor = value.accentColor;
    $("comic-window-title").textContent = `${value.num}. ${value.name} · 만화`;

    const stepTabs = $("comic-step-tabs");
    const previewBackBtn = $("btn-comic-preview-back");
    if (state.comicPreviewMode) {
      stepTabs.hidden = true;
      previewBackBtn.hidden = false;
    } else {
      stepTabs.hidden = false;
      previewBackBtn.hidden = true;
      renderStepTabs(stepTabs, "comic", value);
    }

    const imgs = (value.comic && value.comic.images) || [];
    const dialogues = (value.comic && value.comic.dialogues) || [];
    const totalCuts = imgs.length;
    if (totalCuts === 0) {
      if (state.comicPreviewMode) {
        showScreen("comics");
      } else {
        renderExplain(value);
        showScreen("explain");
      }
      return;
    }

    const creditEl = $("comic-ai-credit");
    creditEl.textContent = (value.comic && value.comic.credit) || "그림·목소리: 생성형 AI로 제작";
    creditEl.hidden = !(value.comic && value.comic.isAiGenerated);

    const fillEl = $("comic-progress-fill");
    fillEl.style.backgroundColor = value.accentColor || "var(--mint)";
    fillEl.style.width = "0%";

    const imgEl = $("comic-active-img");
    const bubbleEl = $("comic-bubble");
    const speakerEl = $("comic-bubble-speaker");
    const textEl = $("comic-bubble-text");

    let currentIdx = 0;
    let playbackToken = 0;

    function clearCutTimers() {
      if (state.comicTimer) {
        clearInterval(state.comicTimer);
        state.comicTimer = null;
      }
      if (state.comicAdvanceTimeout) {
        clearTimeout(state.comicAdvanceTimeout);
        state.comicAdvanceTimeout = null;
      }
      if (state.comicAudio) {
        try {
          state.comicAudio.pause();
          state.comicAudio.currentTime = 0;
          state.comicAudio.onended = null;
          state.comicAudio.onerror = null;
        } catch (_) {}
        state.comicAudio = null;
      }
    }

    function setOverallProgress(idx, cutPct) {
      const clamped = Math.max(0, Math.min(1, cutPct));
      const pct = Math.min(100, ((idx + clamped) / totalCuts) * 100);
      fillEl.style.width = `${pct}%`;
    }

    function advanceFrom(idx, token) {
      if (token !== playbackToken || state.currentScreen !== "comic") return;
      clearCutTimers();
      setOverallProgress(idx, 1);
      if (idx + 1 >= totalCuts) {
        const wasPreview = state.comicPreviewMode;
        stopComicPlayback();
        state.comicPreviewMode = false;
        if (wasPreview) {
          showScreen("comics");
        } else {
          renderExplain(value);
          showScreen("explain");
        }
      } else {
        showCut(idx + 1);
      }
    }

    function runSilentCutTimer(idx, token) {
      clearCutTimers();
      const startedAt = Date.now();
      state.comicTimer = setInterval(() => {
        if (token !== playbackToken || state.currentScreen !== "comic") return;
        const elapsed = Date.now() - startedAt;
        setOverallProgress(idx, elapsed / COMIC_CUT_MS);
        if (elapsed >= COMIC_CUT_MS) {
          advanceFrom(idx, token);
        }
      }, 60);
    }

    function playCutMedia(idx, token) {
      clearCutTimers();
      setOverallProgress(idx, 0);
      const d = dialogues[idx];
      const audioSrc = d && d.audio;

      if (!state.soundOn || !audioSrc) {
        runSilentCutTimer(idx, token);
        return;
      }

      const audio = new Audio(audioSrc);
      audio.preload = "auto";
      state.comicAudio = audio;

      audio.onended = () => {
        if (token !== playbackToken || state.currentScreen !== "comic") return;
        setOverallProgress(idx, 1);
        state.comicAdvanceTimeout = setTimeout(() => {
          advanceFrom(idx, token);
        }, COMIC_AFTER_AUDIO_MS);
      };

      audio.onerror = () => {
        if (token !== playbackToken || state.currentScreen !== "comic") return;
        runSilentCutTimer(idx, token);
      };

      state.comicTimer = setInterval(() => {
        if (token !== playbackToken || state.currentScreen !== "comic") return;
        if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
          setOverallProgress(idx, audio.currentTime / audio.duration);
        }
      }, 60);

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (token !== playbackToken || state.currentScreen !== "comic") return;
          runSilentCutTimer(idx, token);
        });
      }
    }

    function showCut(idx) {
      currentIdx = idx;
      playbackToken++;
      const token = playbackToken;

      imgEl.classList.remove("is-fade-in");
      imgEl.src = imgs[idx];
      imgEl.alt = `${value.name} 만화 장면`;
      void imgEl.offsetWidth;
      imgEl.classList.add("is-fade-in");

      const d = dialogues[idx];
      if (d && d.text) {
        const b = d.bubble || {};
        speakerEl.textContent = d.speaker || "";
        speakerEl.hidden = !d.speaker;
        speakerEl.style.setProperty("--speaker-bg", b.speakerBg || "var(--lemon)");
        textEl.textContent = d.text;
        bubbleEl.style.setProperty("--bubble-left", b.left || "50%");
        bubbleEl.style.setProperty("--bubble-top", b.top || "3%");
        bubbleEl.style.setProperty("--tail-left", b.tailLeft || "50%");
        bubbleEl.style.setProperty("--bubble-max-w", b.maxWidth || "80%");
        bubbleEl.hidden = false;
        bubbleEl.style.animation = "none";
        void bubbleEl.offsetWidth;
        bubbleEl.style.animation = "";
      } else {
        bubbleEl.hidden = true;
      }

      playCutMedia(idx, token);
    }

    // 만화 재생 중 전체 소리 버튼 전환 시 즉시 반영
    state.comicCutHandler = () => {
      if (state.currentScreen !== "comic") return;
      playbackToken++;
      playCutMedia(currentIdx, playbackToken);
    };

    showCut(0);
  }

  // 10. 만화 모아보기 화면 (5편 선택 재생, 배지·진행 상태에 영향 없음)
  function renderComicsCollection() {
    $("comics-win-title").textContent = `${APP_DATA.schoolName} · 5대 핵심 가치 만화 모아보기`;
    const grid = $("comics-collection-grid");
    grid.innerHTML = "";

    APP_DATA.values.forEach((v) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "comic-pick-card";

      const head = document.createElement("div");
      head.className = "comic-pick-head";
      head.style.backgroundColor = v.accentColor || v.headerBg;
      head.textContent = `${v.num} ${v.name}`;

      const thumb = document.createElement("div");
      thumb.className = "comic-pick-thumb";
      const firstImg = v.comic && v.comic.images && v.comic.images[0];
      if (firstImg) {
        const img = document.createElement("img");
        img.src = firstImg;
        img.alt = `${v.name} 만화 대표 장면`;
        thumb.appendChild(img);
      }

      const foot = document.createElement("div");
      foot.className = "comic-pick-foot";
      foot.textContent = "만화 보기 ▶";

      card.appendChild(head);
      card.appendChild(thumb);
      card.appendChild(foot);
      card.addEventListener("click", () => {
        sfxClick();
        renderComic(v, true);
        showScreen("comic");
      });

      grid.appendChild(card);
    });
  }

  // 11. 미션 모아보기 화면 (5종 선택 체험, 배지·진행 상태에 영향 없음)
  function renderMissionsCollection() {
    $("missions-win-title").textContent = `${APP_DATA.schoolName} · 5대 핵심 가치 미션 모아보기`;
    const grid = $("missions-collection-grid");
    grid.innerHTML = "";

    APP_DATA.values.forEach((v) => {
      if (!v.mission) return;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "comic-pick-card";

      const head = document.createElement("div");
      head.className = "comic-pick-head";
      head.style.backgroundColor = v.accentColor || v.headerBg;
      head.textContent = `${v.num} ${v.name}`;

      const thumb = document.createElement("div");
      thumb.className = "mission-pick-thumb";
      thumb.style.backgroundColor = v.softBg || "#fffdf9";
      const emoji = document.createElement("div");
      emoji.className = "mission-pick-emoji";
      emoji.setAttribute("aria-hidden", "true");
      emoji.textContent = v.mission.previewEmoji || "🔒";
      const mTitle = document.createElement("div");
      mTitle.className = "mission-pick-title";
      mTitle.textContent = v.mission.title;
      thumb.appendChild(emoji);
      thumb.appendChild(mTitle);

      const foot = document.createElement("div");
      foot.className = "comic-pick-foot";
      foot.textContent = "미션 해 보기 ▶";

      card.appendChild(head);
      card.appendChild(thumb);
      card.appendChild(foot);
      card.addEventListener("click", () => {
        sfxClick();
        renderMission(v, true);
        showScreen("mission");
      });

      grid.appendChild(card);
    });
  }

  // 4. 설명 화면
  function renderExplain(value) {
    const header = $("explain-header");
    header.className = `window-header ${value.themeClass}`;
    header.style.backgroundColor = value.accentColor;
    $("explain-window-title").textContent = `${value.num}. ${value.name} · 설명`;
    renderStepTabs($("explain-step-tabs"), "explain", value);

    $("explain-visual-card").style.backgroundColor = value.softBg;
    $("explain-visual-card").style.borderColor = value.accentColor;
    fillBadgeSlot(
      $("explain-badge-slot"),
      value,
      state.earned.has(value.id),
      $("explain-badge-ai")
    );
    $("explain-badge-ai").textContent = APP_DATA.badgeCredit || "배지 그림: 생성형 AI로 제작";
    $("explain-value-index").textContent = `핵심 가치 ${value.num} / 05`;
    $("explain-value-label").textContent = `${value.name} 설명`;
    $("explain-desc-text").textContent = value.description;
    $("explain-source-text").textContent = value.descriptionSource || "";

    $("btn-explain-prev").textContent = hasComic(value) ? "◀ 만화" : "◀ 바탕화면";
    $("btn-explain-next").textContent = hasMission(value) ? "다음: 미션 ▶" : "다음: 약속 ▶";
  }

  // 5. 상황 미션 화면 (5대 핵심 가치 공통 디벗 카드 · 주도성 기준)
  function renderMission(value, previewMode) {
    state.missionPreviewMode = Boolean(previewMode);
    const header = $("mission-header");
    header.className = `window-header ${value.themeClass}`;
    header.style.backgroundColor = value.accentColor;
    $("mission-window-title").textContent = `${value.num}. ${value.name} · 미션`;

    const stepTabs = $("mission-step-tabs");
    if (state.missionPreviewMode) {
      stepTabs.hidden = true;
      $("btn-mission-prev").textContent = "◀ 미션 목록으로";
    } else {
      stepTabs.hidden = false;
      renderStepTabs(stepTabs, "mission", value);
      $("btn-mission-prev").textContent = "◀ 설명";
    }

    const m = value.mission;
    const box = $("mission-slot-box");
    box.innerHTML = "";
    box.style.setProperty("--soft-tint", value.softBg || "#e6fff9");
    if (!m) return;

    // 1) '미션' 꼬리표와 제목 (+ 진행 개수)
    const titleRow = document.createElement("div");
    titleRow.className = "mission-title-row";
    const titleLeft = document.createElement("div");
    titleLeft.className = "mission-title-left";
    const tagEl = document.createElement("span");
    tagEl.className = "mission-tag";
    tagEl.textContent = "미션";
    const titleEl = document.createElement("h2");
    titleEl.className = "mission-title";
    titleEl.textContent = m.title;
    titleLeft.appendChild(tagEl);
    titleLeft.appendChild(titleEl);

    const pill = document.createElement("span");
    pill.className = "mission-status-pill";
    titleRow.appendChild(titleLeft);
    titleRow.appendChild(pill);
    box.appendChild(titleRow);

    // 2) 상황 한 문장 + 지시 한 문장(굵고 크게)
    const promptCard = document.createElement("div");
    promptCard.className = "mission-prompt-card";
    const sitEl = document.createElement("p");
    sitEl.className = "mission-situation";
    sitEl.textContent = m.situation;
    const insEl = document.createElement("p");
    insEl.className = "mission-instruction";
    insEl.textContent = m.instruction;
    promptCard.appendChild(sitEl);
    promptCard.appendChild(insEl);
    box.appendChild(promptCard);

    // 3) 결과/안내 칸 (말풍선·카드·디벗 화면 바로 위에 배치)
    const resultBar = document.createElement("div");
    resultBar.className = "mission-result-bar";
    const resultCopy = document.createElement("div");
    resultCopy.className = "mission-result-copy";
    const resultBadge = document.createElement("span");
    resultBadge.className = "mission-result-badge";
    resultBadge.textContent = "안내";
    const resultText = document.createElement("span");
    resultText.textContent =
      m.type === "order"
        ? "아래 카드 4개 중 1번 차례를 먼저 눌러 보세요."
        : m.type === "dismiss_notifications"
          ? "아래 오른쪽 알림 중 공부와 상관없는 알림의 ✕ 버튼을 눌러 보세요."
          : m.type === "rewrite_chat"
            ? "아래 말풍선 4개 중 친구를 돕는 따뜻한 말을 눌러 보세요."
            : m.type === "find_privacy"
              ? "아래 사진 속 물건 중 개인정보가 담긴 곳을 눌러 별 스티커로 가려 보세요."
              : "아래 출처 딱지를 끌어다 알맞은 카드의 빈 칸에 놓아 보세요.";
    resultCopy.appendChild(resultBadge);
    resultCopy.appendChild(resultText);

    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "btn btn-primary mission-result-go-btn";
    goBtn.textContent = state.missionPreviewMode ? "미션 목록으로" : "약속 보러 가기";
    goBtn.hidden = true;
    goBtn.addEventListener("click", () => {
      sfxClick();
      if (state.missionPreviewMode) {
        state.missionPreviewMode = false;
        showScreen("missions");
      } else {
        renderPledge(value);
        showScreen("pledge");
      }
    });

    resultBar.appendChild(resultCopy);
    resultBar.appendChild(goBtn);
    box.appendChild(resultBar);

    // 4) 진짜 디벗 화면처럼 보이는 카드 하나
    const dibotFrame = document.createElement("div");
    dibotFrame.className = "dibot-frame";
    const dibotScreen = document.createElement("div");
    dibotScreen.className = "dibot-screen";

    const appBar = document.createElement("div");
    appBar.className = "dibot-app-bar";
    const appLeft = document.createElement("div");
    appLeft.className = "dibot-app-left";
    const appIcon = document.createElement("span");
    appIcon.className = "dibot-lock-icon";
    appIcon.textContent =
      m.type === "order"
        ? "🔒"
        : m.type === "dismiss_notifications"
          ? "🔔"
          : m.type === "rewrite_chat"
            ? "💬"
            : m.type === "find_privacy"
              ? "📷"
              : "🪐";
    const barTitle = document.createElement("span");
    barTitle.className = "dibot-app-title";
    barTitle.textContent = m.appTitle || m.title;
    appLeft.appendChild(appIcon);
    appLeft.appendChild(barTitle);

    const statusBadge = document.createElement("span");
    statusBadge.className = "dibot-lock-badge";
    statusBadge.textContent = m.type === "order" ? "잠금 중" : "진행 중";
    appBar.appendChild(appLeft);
    appBar.appendChild(statusBadge);

    const body = document.createElement("div");
    body.className = "dibot-body";

    dibotScreen.appendChild(appBar);
    dibotScreen.appendChild(body);
    dibotFrame.appendChild(dibotScreen);
    box.appendChild(dibotFrame);

    function triggerWrong(el) {
      playTone(220, 0.14, "sawtooth", 0.05);
      if (el) {
        el.classList.remove("is-shake", "is-wrong");
        void el.offsetWidth;
        el.classList.add("is-shake", "is-wrong");
        setTimeout(() => {
          el.classList.remove("is-wrong");
        }, 420);
      }
      resultBar.className = "mission-result-bar is-hint";
      resultBadge.textContent = "힌트";
      resultText.textContent = m.hint;
    }

    function completeMission(doneLabel) {
      sfxFanfare();
      appBar.classList.add("is-unlocked");
      if (m.type === "order") {
        appIcon.textContent = "🔓";
        barTitle.textContent = "디벗 AI 학습 도우미 · 내 생각 잠금 해제 완료!";
      }
      statusBadge.textContent = doneLabel || "완료!";
      statusBadge.classList.add("is-unlocked");
      pill.textContent = "미션 완료!";
      pill.classList.add("is-done");
      resultBar.className = "mission-result-bar is-lesson";
      resultBadge.textContent = "미션 완료!";
      resultText.textContent = m.lesson;
      goBtn.hidden = false;
    }

    // [01 주도성] 순서 맞히기
    if (m.type === "order") {
      let nextOrder = 1;
      const total = m.items.length;
      pill.textContent = `0 / ${total}`;

      const slotsRow = document.createElement("div");
      slotsRow.className = "order-slots-row";
      const slotEls = [];
      for (let i = 1; i <= total; i++) {
        if (i > 1) {
          const arrow = document.createElement("span");
          arrow.className = "order-arrow";
          arrow.setAttribute("aria-hidden", "true");
          arrow.textContent = "→";
          slotsRow.appendChild(arrow);
        }
        const s = document.createElement("div");
        s.className = i === 1 ? "order-slot is-current" : "order-slot";
        const num = document.createElement("span");
        num.className = "order-slot-num";
        num.textContent = `${i}번`;
        const em = document.createElement("span");
        em.className = "order-slot-emoji";
        em.hidden = true;
        const lbl = document.createElement("span");
        lbl.className = "order-slot-text";
        lbl.textContent = i === 1 ? "여기에 1번!" : "다음 차례";
        s.appendChild(num);
        s.appendChild(em);
        s.appendChild(lbl);
        slotsRow.appendChild(s);
        slotEls.push({ el: s, em, lbl });
      }
      body.appendChild(slotsRow);

      const pool = document.createElement("div");
      pool.className = "order-pool-grid";
      m.items.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "order-card-btn";

        const emChip = document.createElement("span");
        emChip.className = "order-emoji-chip";
        emChip.setAttribute("aria-hidden", "true");
        emChip.textContent = item.emoji;

        const tx = document.createElement("span");
        tx.className = "order-card-label";
        tx.textContent = item.text;

        const mark = document.createElement("span");
        mark.className = "order-picked-mark";
        mark.hidden = true;

        btn.appendChild(emChip);
        btn.appendChild(tx);
        btn.appendChild(mark);

        btn.addEventListener("click", () => {
          if (item.order === nextOrder) {
            sfxCheck();
            btn.disabled = true;
            btn.classList.add("is-correct");
            mark.textContent = `✓ ${item.order}번`;
            mark.hidden = false;

            const slot = slotEls[nextOrder - 1];
            slot.el.classList.remove("is-current");
            slot.el.classList.add("is-filled");
            slot.em.textContent = item.emoji;
            slot.em.hidden = false;
            slot.lbl.textContent = item.text;

            nextOrder++;
            pill.textContent = `${nextOrder - 1} / ${total}`;

            if (nextOrder <= total) {
              const cur = slotEls[nextOrder - 1];
              cur.el.classList.add("is-current");
              cur.lbl.textContent = `여기에 ${nextOrder}번!`;
              resultBar.className = "mission-result-bar";
              resultBadge.textContent = "좋아요!";
              resultText.textContent = `${nextOrder - 1}번을 맞혔어요! 이제 ${nextOrder}번 차례를 눌러 보세요.`;
            } else {
              completeMission("잠금 해제!");
            }
          } else {
            triggerWrong(btn);
          }
        });
        pool.appendChild(btn);
      });
      body.appendChild(pool);
      return;
    }

    // [02 합목적성] 공부와 상관없는 알림 닫기
    if (m.type === "dismiss_notifications") {
      const targetCount = m.items.filter((x) => x.shouldClose).length;
      let closedCount = 0;
      pill.textContent = `닫음 0 / ${targetCount}`;

      const layout = document.createElement("div");
      layout.className = "notif-layout";

      const desk = document.createElement("div");
      desk.className = "notif-study-desk";
      const deskEmoji = document.createElement("div");
      deskEmoji.className = "notif-desk-emoji";
      deskEmoji.setAttribute("aria-hidden", "true");
      deskEmoji.textContent = "📘";
      const mathTitle = document.createElement("div");
      mathTitle.className = "notif-math-title";
      mathTitle.textContent = "수학 수업 중";
      const mathProblem = document.createElement("div");
      mathProblem.className = "notif-math-problem";
      mathProblem.textContent = "1/4 + 2/4 = ?";
      desk.appendChild(deskEmoji);
      desk.appendChild(mathTitle);
      desk.appendChild(mathProblem);
      layout.appendChild(desk);

      const stack = document.createElement("div");
      stack.className = "notif-stack";
      m.items.forEach((item) => {
        const card = document.createElement("div");
        card.className = "notif-card";
        const main = document.createElement("div");
        main.className = "notif-card-main";
        const em = document.createElement("span");
        em.className = "notif-emoji";
        em.setAttribute("aria-hidden", "true");
        em.textContent = item.emoji;
        const tx = document.createElement("span");
        tx.textContent = item.text;
        main.appendChild(em);
        main.appendChild(tx);

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "notif-close-btn";
        closeBtn.setAttribute("aria-label", `${item.text} 알림 닫기`);
        closeBtn.textContent = "✕";
        closeBtn.addEventListener("click", () => {
          if (item.shouldClose) {
            sfxCheck();
            card.classList.add("is-closed");
            closeBtn.disabled = true;
            closeBtn.textContent = "닫음";
            closedCount++;
            pill.textContent = `닫음 ${closedCount} / ${targetCount}`;
            if (closedCount < targetCount) {
              resultBar.className = "mission-result-bar";
              resultBadge.textContent = "좋아요!";
              resultText.textContent = `공부와 상관없는 알림을 잘 닫았어요! (${targetCount - closedCount}개 남았어요)`;
            } else {
              completeMission("집중 준비!");
            }
          } else {
            triggerWrong(card);
          }
        });
        card.appendChild(main);
        card.appendChild(closeBtn);
        stack.appendChild(card);
      });
      layout.appendChild(stack);
      body.appendChild(layout);
      return;
    }

    // [03 포용성] 속상한 말을 친절한 말로 바꾸기
    if (m.type === "rewrite_chat") {
      let solved = false;
      pill.textContent = "0 / 1";

      const room = document.createElement("div");
      room.className = "chat-room";

      const log = document.createElement("div");
      log.className = "chat-log";
      const friendMsg = document.createElement("div");
      friendMsg.className = "chat-msg is-friend";
      friendMsg.textContent = `친구: ${m.friendMessage}`;
      log.appendChild(friendMsg);
      room.appendChild(log);

      const draftBar = document.createElement("div");
      draftBar.className = "chat-draft-bar";
      const dLabel = document.createElement("span");
      dLabel.className = "chat-draft-label";
      dLabel.textContent = "내 입력창";
      const dText = document.createElement("span");
      dText.className = "chat-draft-text";
      dText.textContent = m.initialDraft;
      draftBar.appendChild(dLabel);
      draftBar.appendChild(dText);
      room.appendChild(draftBar);

      const grid = document.createElement("div");
      grid.className = "chat-choices-grid";
      m.items.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chat-choice-btn";
        const emChip = document.createElement("span");
        emChip.className = "order-emoji-chip";
        emChip.setAttribute("aria-hidden", "true");
        emChip.textContent = item.emoji;
        const tx = document.createElement("span");
        tx.className = "order-card-label";
        tx.textContent = item.text;
        btn.appendChild(emChip);
        btn.appendChild(tx);

        btn.addEventListener("click", () => {
          if (solved) return;
          if (item.correct) {
            solved = true;
            btn.classList.add("is-right");
            draftBar.classList.add("is-fixed");
            dLabel.textContent = "고친 말";
            dText.textContent = item.text;
            const myMsg = document.createElement("div");
            myMsg.className = "chat-msg is-me";
            myMsg.textContent = `나: ${item.text.replace(/^"|"$/g, "")}`;
            log.appendChild(myMsg);
            grid.querySelectorAll("button").forEach((b) => (b.disabled = true));
            pill.textContent = "1 / 1";
            completeMission("전송 완료!");
          } else {
            triggerWrong(btn);
          }
        });
        grid.appendChild(btn);
      });
      room.appendChild(grid);
      body.appendChild(room);
      return;
    }

    // [04 안전성] 사진 속 개인정보 찾아 가리기
    if (m.type === "find_privacy") {
      const targetCount = m.items.filter((x) => x.isPrivate).length;
      let covered = 0;
      pill.textContent = `가림 0 / ${targetCount}`;

      const scene = document.createElement("div");
      scene.className = "privacy-scene";
      const board = document.createElement("div");
      board.className = "scene-board";
      const win = document.createElement("div");
      win.className = "scene-window";
      scene.appendChild(board);
      scene.appendChild(win);

      m.items.forEach((item) => {
        const hs = document.createElement("button");
        hs.type = "button";
        hs.className = `photo-hotspot ${item.pos}`;
        const em = document.createElement("span");
        em.className = "hs-emoji";
        em.setAttribute("aria-hidden", "true");
        em.textContent = item.emoji;
        const t = document.createElement("span");
        t.className = "hs-title";
        t.textContent = item.label;
        const sub = document.createElement("span");
        sub.className = "hs-sub";
        sub.textContent = item.text;
        hs.appendChild(em);
        hs.appendChild(t);
        hs.appendChild(sub);

        hs.addEventListener("click", () => {
          if (item.isPrivate) {
            sfxCheck();
            hs.classList.add("is-covered");
            hs.disabled = true;
            em.textContent = "⭐";
            sub.textContent = "가림!";
            covered++;
            pill.textContent = `가림 ${covered} / ${targetCount}`;
            if (covered < targetCount) {
              resultBar.className = "mission-result-bar";
              resultBadge.textContent = "좋아요!";
              resultText.textContent = `별 스티커로 잘 가렸어요! (${targetCount - covered}곳 더 찾아보세요)`;
            } else {
              completeMission("안전 확인!");
            }
          } else {
            triggerWrong(hs);
          }
        });
        scene.appendChild(hs);
      });
      body.appendChild(scene);
      return;
    }

    // [05 투명성] 가져온 자료에 출처 붙이기 (터치 드래그 + 눌러서 옮기기)
    if (m.type === "drag_citation") {
      const targetCount = m.slots.length;
      let matched = 0;
      let selectedItem = null;
      let selectedBtn = null;
      pill.textContent = `붙임 0 / ${targetCount}`;

      const slidesRow = document.createElement("div");
      slidesRow.className = "cite-slides-row";
      const dropEntries = [];

      function updateReadyZones() {
        dropEntries.forEach(({ dz }) => {
          dz.classList.toggle("is-ready", Boolean(selectedItem) && dz.dataset.filled !== "1");
        });
      }

      function clearSelection() {
        if (selectedBtn) selectedBtn.classList.remove("is-selected");
        selectedItem = null;
        selectedBtn = null;
        updateReadyZones();
      }

      function tryPlace(item, btnEl, slot, dz) {
        if (!item || dz.dataset.filled === "1") return;
        if (item.target === slot.id) {
          sfxCheck();
          dz.dataset.filled = "1";
          dz.classList.remove("is-over", "is-ready");
          dz.classList.add("is-filled");
          dz.textContent = `✓ ${item.emoji} ${item.text}`;
          if (btnEl) {
            btnEl.classList.remove("is-selected");
            btnEl.disabled = true;
          }
          clearSelection();
          matched++;
          pill.textContent = `붙임 ${matched} / ${targetCount}`;
          if (matched < targetCount) {
            resultBar.className = "mission-result-bar";
            resultBadge.textContent = "좋아요!";
            resultText.textContent = `알맞은 출처를 잘 붙였어요! (${targetCount - matched}곳 남았어요)`;
          } else {
            completeMission("출처 완료!");
          }
        } else {
          dz.classList.remove("is-over");
          triggerWrong(btnEl || dz);
          if (dz && btnEl) {
            dz.classList.remove("is-shake", "is-wrong");
            void dz.offsetWidth;
            dz.classList.add("is-wrong");
            setTimeout(() => dz.classList.remove("is-wrong"), 420);
          }
        }
      }

      m.slots.forEach((slot) => {
        const card = document.createElement("div");
        card.className = "cite-slide-card";
        const vis = document.createElement("div");
        vis.className = "cite-slide-visual";
        vis.setAttribute("aria-hidden", "true");
        vis.textContent = slot.emoji;
        const st = document.createElement("div");
        st.className = "cite-slide-title";
        st.textContent = slot.title;
        const sd = document.createElement("div");
        sd.className = "cite-slide-desc";
        sd.textContent = slot.desc;

        const dz = document.createElement("button");
        dz.type = "button";
        dz.className = "cite-drop-zone";
        dz.textContent = "여기에 출처 붙이기";
        dz.dataset.filled = "0";
        dz.addEventListener("click", () => {
          if (selectedItem) {
            tryPlace(selectedItem, selectedBtn, slot, dz);
          }
        });

        dropEntries.push({ slot, dz });
        card.appendChild(vis);
        card.appendChild(st);
        card.appendChild(sd);
        card.appendChild(dz);
        slidesRow.appendChild(card);
      });
      body.appendChild(slidesRow);

      const tray = document.createElement("div");
      tray.className = "cite-tray-row";
      m.items.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cite-sticker-chip";
        const em = document.createElement("span");
        em.className = "notif-emoji";
        em.setAttribute("aria-hidden", "true");
        em.textContent = item.emoji;
        const tx = document.createElement("span");
        tx.textContent = item.text;
        btn.appendChild(em);
        btn.appendChild(tx);

        // Pointer Events로 디벗 손가락 끌기 + 마우스 끌기 + 가볍게 눌러 선택 모두 지원
        let ghost = null;
        let startX = 0;
        let startY = 0;
        let dragged = false;
        let activePointerId = null;

        function findHoverDrop(clientX, clientY) {
          let hit = null;
          dropEntries.forEach((entry) => {
            if (entry.dz.dataset.filled === "1") return;
            const r = entry.dz.getBoundingClientRect();
            const inside =
              clientX >= r.left - 8 &&
              clientX <= r.right + 8 &&
              clientY >= r.top - 8 &&
              clientY <= r.bottom + 8;
            entry.dz.classList.toggle("is-over", inside);
            if (inside) hit = entry;
          });
          return hit;
        }

        function cleanupDrag() {
          if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
          ghost = null;
          dropEntries.forEach((e) => e.dz.classList.remove("is-over"));
          activePointerId = null;
        }

        btn.addEventListener("pointerdown", (e) => {
          if (btn.disabled) return;
          activePointerId = e.pointerId;
          startX = e.clientX;
          startY = e.clientY;
          dragged = false;
          if (btn.setPointerCapture) {
            try {
              btn.setPointerCapture(e.pointerId);
            } catch (_) {}
          }
        });

        btn.addEventListener("pointermove", (e) => {
          if (activePointerId !== e.pointerId || btn.disabled) return;
          const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
          if (!dragged && dist > 8) {
            dragged = true;
            ghost = document.createElement("div");
            ghost.className = "cite-drag-ghost";
            ghost.textContent = `${item.emoji} ${item.text}`;
            document.body.appendChild(ghost);
          }
          if (dragged && ghost) {
            ghost.style.left = `${e.clientX}px`;
            ghost.style.top = `${e.clientY}px`;
            findHoverDrop(e.clientX, e.clientY);
          }
        });

        btn.addEventListener("pointerup", (e) => {
          if (activePointerId !== e.pointerId) return;
          if (dragged) {
            const hit = findHoverDrop(e.clientX, e.clientY);
            cleanupDrag();
            if (hit) {
              tryPlace(item, btn, hit.slot, hit.dz);
            }
            return;
          }
          cleanupDrag();
          sfxClick();
          if (selectedBtn === btn) {
            clearSelection();
          } else {
            if (selectedBtn) selectedBtn.classList.remove("is-selected");
            btn.classList.add("is-selected");
            selectedItem = item;
            selectedBtn = btn;
            updateReadyZones();
            resultBar.className = "mission-result-bar";
            resultBadge.textContent = "선택됨";
            resultText.textContent = "이제 위 발표 카드의 노란 출처 칸을 눌러 붙여 보세요!";
          }
        });

        btn.addEventListener("pointercancel", cleanupDrag);
        tray.appendChild(btn);
      });
      body.appendChild(tray);
    }
  }

  // 6. 약속 체크 화면 (가치마다 3개)
  function renderPledge(value) {
    const header = $("pledge-header");
    header.className = `window-header ${value.themeClass}`;
    header.style.backgroundColor = value.accentColor;
    $("pledge-window-title").textContent = `${value.num}. ${value.name} · 약속`;
    renderStepTabs($("pledge-step-tabs"), "pledge", value);

    if (!state.checkedMap[value.id]) {
      state.checkedMap[value.id] = value.pledges.map(() => false);
    }
    const checks = state.checkedMap[value.id];
    const list = $("pledge-list");
    list.innerHTML = "";

    value.pledges.forEach((p, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pledge-card ${checks[i] ? "is-checked" : ""}`;
      btn.setAttribute("aria-pressed", String(checks[i]));

      const box = document.createElement("div");
      box.className = "pledge-checkbox";
      box.textContent = checks[i] ? "✓" : "";

      const content = document.createElement("div");
      content.className = "pledge-content";

      const txt = document.createElement("div");
      txt.className = "pledge-text";
      txt.textContent = `${i + 1}. ${p.text}`;
      content.appendChild(txt);

      if (p.cite) {
        const cite = document.createElement("div");
        cite.className = "pledge-cite";
        cite.textContent = p.cite;
        content.appendChild(cite);
      }

      btn.appendChild(box);
      btn.appendChild(content);

      btn.addEventListener("click", () => {
        checks[i] = !checks[i];
        sfxCheck();
        renderPledge(value);
      });
      list.appendChild(btn);
    });

    const doneCount = checks.filter(Boolean).length;
    const total = value.pledges.length;
    $("pledge-counter").textContent = `${doneCount} / ${total} 완료`;
    $("btn-pledge-prev").textContent = hasMission(value) ? "◀ 미션" : "◀ 설명";

    const claimBtn = $("btn-claim-badge");
    const allDone = doneCount === total;
    claimBtn.disabled = !allDone;
    claimBtn.textContent = allDone
      ? state.earned.has(value.id)
        ? "★ 배지 다시 보기"
        : "★ 배지 받기!"
      : `★ 배지 받기! (${total}개 모두 체크)`;
  }

  // 7. 배지 획득 팝업 (로딩 바 + 별 폭죽 + 효과음)
  function openBadgePopup(value) {
    state.earned.add(value.id);
    renderTaskbar();

    const modal = $("modal-badge");
    const popupHeader = $("badge-popup-header");
    popupHeader.className = `window-header ${value.themeClass}`;
    popupHeader.style.backgroundColor = value.accentColor;
    $("badge-popup-win-title").textContent = `${value.name} 배지 도착!`;
    $("badge-loading-title").textContent = `${value.name} 배지 준비 중...`;
    $("badge-loading-phase").hidden = false;
    $("badge-reveal-phase").hidden = true;
    $("confetti-layer").innerHTML = "";
    const oldBack = modal.querySelector(".burst-back-layer");
    if (oldBack) oldBack.innerHTML = "";
    $("popup-progress-fill").style.width = "0%";
    $("badge-loading-percent").textContent = "0%";
    modal.hidden = false;

    if (state.badgeTimer) clearInterval(state.badgeTimer);
    let pct = 0;
    let tick = 0;
    state.badgeTimer = setInterval(() => {
      pct = Math.min(100, pct + 10);
      tick++;
      $("popup-progress-fill").style.width = `${pct}%`;
      $("badge-loading-percent").textContent = `${pct}%`;
      if (pct < 100) sfxLoadingTick(tick);

      if (pct >= 100) {
        clearInterval(state.badgeTimer);
        state.badgeTimer = null;
        revealBadge(value);
      }
    }, 90);
  }

  function revealBadge(value) {
    $("badge-loading-phase").hidden = true;
    $("badge-reveal-phase").hidden = false;

    const slot = $("badge-reveal-slot");
    slot.classList.remove("pop-in");
    fillBadgeSlot(slot, value, true, $("badge-reveal-ai"));
    $("badge-reveal-ai").textContent = APP_DATA.badgeCredit || "배지 그림: 생성형 AI로 제작";
    void slot.offsetWidth;
    slot.classList.add("pop-in");

    $("badge-modal-title").textContent = `${value.name} 배지 획득!`;
    $("badge-reveal-msg").textContent = value.badgeMessage || `${value.name} 배지를 받았어요!`;

    const allDone = state.earned.size === APP_DATA.values.length;
    $("btn-badge-continue").textContent = allDone ? "★ 다짐서 만들기!" : "바탕화면으로 돌아가기";

    sfxFanfare();
    launchConfetti(value.accentColor);
  }

  function launchConfetti(accentColor) {
    const modal = $("modal-badge");
    const layer = $("confetti-layer");
    layer.innerHTML = "";
    let backLayer = modal.querySelector(".burst-back-layer");
    if (!backLayer) {
      backLayer = document.createElement("div");
      backLayer.className = "burst-back-layer";
      backLayer.setAttribute("aria-hidden", "true");
      modal.insertBefore(backLayer, modal.firstChild);
    }
    backLayer.innerHTML = "";
    const keyColor = accentColor || "#FEF08A";

    // 방사형 햇살 버스트 (팝업 뒤 레이어)
    const rays = document.createElement("div");
    rays.className = "burst-rays";
    rays.style.setProperty("--ray-color", keyColor);
    backLayer.appendChild(rays);

    // 이중 충격파 링 (팝업 뒤 레이어)
    [keyColor, "#FFFFFF"].forEach((col, idx) => {
      const ring = document.createElement("div");
      ring.className = idx === 1 ? "burst-ring is-second" : "burst-ring";
      ring.style.setProperty("--ring-color", col);
      backLayer.appendChild(ring);
    });

    // 터지듯 퍼지는 별·도트 파티클 40개
    const chars = ["★", "✦", "◆", "♥", "♪"];
    const colors = [keyColor, "#FEF08A", "#7EF9E8", "#E2D4FF", "#FFB8DC", "#B8EBFF", "#FFFFFF"];
    for (let i = 0; i < 40; i++) {
      const isDot = i % 3 === 0;
      const el = document.createElement("span");
      const col = colors[i % colors.length];
      if (isDot) {
        el.className = "burst-dot";
        el.style.backgroundColor = col;
        el.style.setProperty("--sz", `${10 + Math.random() * 10}px`);
      } else {
        el.className = "confetti-star";
        el.textContent = chars[i % chars.length];
        el.style.color = col;
        el.style.textShadow = "2px 2px 0 #1E202C";
        el.style.setProperty("--sz", `${20 + Math.random() * 18}px`);
      }
      el.style.left = "50%";
      el.style.top = "50%";
      const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.18;
      const dist = 130 + Math.random() * 320;
      el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      el.style.setProperty("--rot", `${(Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 240)}deg`);
      el.style.setProperty("--dur", `${0.78 + Math.random() * 0.45}s`);
      el.style.setProperty("--delay", `${(i % 2) * 0.04}s`);
      layer.appendChild(el);
    }
  }

  // 하단 작업 표시줄 렌더링 (배지 5칸 고정, 미획득 흑백)
  function renderTaskbar() {
    const box = $("taskbar-badges");
    box.innerHTML = "";
    APP_DATA.values.forEach((v, idx) => {
      const earned = state.earned.has(v.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tb-badge-btn ${earned ? "is-earned" : "is-unearned"}`;
      if (earned) btn.style.backgroundColor = v.headerBg;
      btn.title = `${v.num}. ${v.name}`;

      const dot = document.createElement("span");
      dot.className = "tb-badge-dot";
      if (v.badge && v.badge.image) {
        const miniImg = document.createElement("img");
        miniImg.className = "tb-badge-img";
        miniImg.src = v.badge.image;
        miniImg.alt = "";
        dot.appendChild(miniImg);
      }
      const label = document.createElement("span");
      label.textContent = earned ? `✓ ${v.name}` : v.name;

      btn.appendChild(dot);
      btn.appendChild(label);
      btn.addEventListener("click", () => {
        sfxClick();
        enterValue(idx);
      });
      box.appendChild(btn);
    });

    const count = state.earned.size;
    const total = APP_DATA.values.length;
    const certBtn = $("btn-taskbar-cert");
    certBtn.disabled = count < total;
    certBtn.textContent = count === total ? "다짐서 열기!" : `다짐서 ${count}/${total}`;
  }

  // 예시용 샘플 서명 그리기 (학생 데이터 저장 없이 메모리에서만 표시)
  function drawSampleSignature(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.strokeStyle = "#1E202C";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // '김무학' 느낌의 깔끔한 손글씨 사인 곡선
    ctx.beginPath();
    ctx.moveTo(95, 58);
    ctx.quadraticCurveTo(125, 22, 148, 42);
    ctx.quadraticCurveTo(132, 68, 112, 74);
    ctx.moveTo(154, 30);
    ctx.lineTo(150, 74);
    ctx.moveTo(174, 38);
    ctx.lineTo(208, 38);
    ctx.lineTo(206, 62);
    ctx.lineTo(174, 62);
    ctx.closePath();
    ctx.moveTo(168, 74);
    ctx.lineTo(216, 74);
    ctx.moveTo(234, 30);
    ctx.quadraticCurveTo(256, 36, 266, 52);
    ctx.quadraticCurveTo(252, 72, 232, 68);
    ctx.moveTo(278, 28);
    ctx.lineTo(276, 78);
    ctx.moveTo(277, 52);
    ctx.lineTo(294, 52);
    ctx.moveTo(296, 64);
    ctx.quadraticCurveTo(322, 58, 344, 66);
    ctx.stroke();
    ctx.restore();
  }

  // 예시 보기 종료 시 기존 입력/서명 복원
  function exitCertPreview() {
    if (!state.certPreviewMode) return;
    const nameInput = $("cert-name-input");
    const canvas = $("signature-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    const backup = state.certPreviewBackup;

    if (nameInput) {
      nameInput.readOnly = false;
      nameInput.value = backup ? backup.name : "";
    }
    if (canvas && ctx) {
      canvas.classList.remove("is-readonly");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (backup && backup.hasSignature && backup.sigDataUrl) {
        const im = new Image();
        im.onload = () => ctx.drawImage(im, 0, 0);
        im.src = backup.sigDataUrl;
      }
    }
    state.hasSignature = backup ? backup.hasSignature : false;
    state.certPreviewMode = false;
    state.certPreviewBackup = null;
  }

  // 8. 다짐서 화면 렌더링
  function renderCertificate() {
    const isPreview = state.certPreviewMode;
    const nameInput = $("cert-name-input");
    const canvas = $("signature-canvas");

    if (isPreview && !state.certPreviewBackup && canvas) {
      state.certPreviewBackup = {
        name: nameInput ? nameInput.value : "",
        hasSignature: state.hasSignature,
        sigDataUrl: state.hasSignature ? canvas.toDataURL() : ""
      };
    }

    $("cert-win-title").textContent = isPreview
      ? `${APP_DATA.schoolName} · ${APP_DATA.promiseName} 다짐서 (예시)`
      : `${APP_DATA.schoolName} · ${APP_DATA.promiseName} 다짐서`;
    $("cert-kicker").textContent = isPreview
      ? `${APP_DATA.schoolName} · 크루 데뷔 임명장 (예시)`
      : `${APP_DATA.schoolName} · 크루 데뷔 임명장`;
    $("cert-main-title").textContent = APP_DATA.promiseName;
    $("cert-vow-text").textContent = formatTemplate(APP_DATA.vowStatement);
    $("cert-date-value").textContent = getTodayLabel();
    $("cert-feedback").textContent = isPreview
      ? "예시 화면이에요. 5대 핵심 가치 배지를 모두 모으면 내 이름과 서명을 직접 쓸 수 있어요!"
      : "";

    if (nameInput) {
      if (isPreview) {
        nameInput.value = "김무학 (예시)";
        nameInput.readOnly = true;
      } else {
        nameInput.readOnly = false;
      }
    }

    if (canvas) {
      if (isPreview) {
        canvas.classList.add("is-readonly");
        drawSampleSignature(canvas);
      } else {
        canvas.classList.remove("is-readonly");
      }
    }

    $("btn-cert-back").textContent = isPreview ? "◀ 처음으로" : "◀ 앨범으로";
    $("btn-clear-sig").hidden = isPreview;
    $("btn-download-png").hidden = isPreview;
    $("btn-reset-all").hidden = isPreview;

    renderEmblem($("cert-emblem-slot"), null);

    // 모은 배지 5개 (예시 보기에서는 5개 모두 컬러로 표시)
    const strip = $("cert-badge-strip");
    strip.innerHTML = "";
    strip.style.flexDirection = "column";
    strip.style.alignItems = "flex-end";
    strip.style.gap = "2px";

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.gap = "6px";

    let anyBadgeAi = false;
    APP_DATA.values.forEach((v) => {
      const badge = document.createElement("div");
      badge.className = "badge-slot badge-slot-cert";
      fillBadgeSlot(badge, v, isPreview ? true : state.earned.has(v.id), null);
      row.appendChild(badge);
      if (v.badge && v.badge.image && v.badge.isAiGenerated) anyBadgeAi = true;
    });
    strip.appendChild(row);

    if (anyBadgeAi) {
      const credit = document.createElement("span");
      credit.className = "ai-credit";
      credit.style.fontSize = "10px";
      credit.style.marginTop = "1px";
      credit.textContent = APP_DATA.badgeCredit || "배지 그림: 생성형 AI로 제작";
      strip.appendChild(credit);
    }

    // 약속 15개 전체 (가치별 3개)
    const grid = $("cert-pledges-grid");
    grid.innerHTML = "";
    APP_DATA.values.forEach((v) => {
      const col = document.createElement("div");
      col.className = "cert-value-col";

      const head = document.createElement("div");
      head.className = `cert-col-head ${v.themeClass}`;
      head.style.backgroundColor = v.accentColor;
      head.textContent = `${v.num} ${v.name}`;

      const list = document.createElement("div");
      list.className = "cert-col-list";
      v.pledges.forEach((p, idx) => {
        const item = document.createElement("div");
        item.className = "cert-col-item";
        const mark = document.createElement("strong");
        mark.textContent = `${idx + 1}.`;
        const txt = document.createElement("span");
        txt.textContent = p.text;
        item.appendChild(mark);
        item.appendChild(txt);
        list.appendChild(item);
      });

      col.appendChild(head);
      col.appendChild(list);
      grid.appendChild(col);
    });
  }

  // 서명 캔버스 설정 (마우스·터치·스타일러스 지원)
  function initSignatureCanvas() {
    const canvas = $("signature-canvas");
    const ctx = canvas.getContext("2d");

    function clearCanvas() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      state.hasSignature = false;
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (state.certPreviewMode) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      state.isDrawing = true;
      state.hasSignature = true;
      const p = getPos(e);
      ctx.strokeStyle = "#1E202C";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (state.certPreviewMode || !state.isDrawing) return;
      e.preventDefault();
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });

    function endDraw() {
      state.isDrawing = false;
    }
    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", endDraw);

    $("btn-clear-sig").addEventListener("click", () => {
      sfxClick();
      clearCanvas();
      $("cert-feedback").textContent = "서명을 지웠어요. 다시 그려 주세요.";
    });

    return { clearCanvas };
  }

  // 캔버스 줄바꿈 도우미
  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || "").split(" ");
    let line = "";
    let lineY = y;
    let lines = 0;

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, lineY);
        lines++;
        if (maxLines && lines >= maxLines) return lineY + lineHeight;
        line = words[i];
        lineY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, lineY);
      lineY += lineHeight;
    }
    return lineY;
  }

  // 둥근 사각형 그리기
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // 가로형 상장형 Y2K 창 프레임 PNG 내려받기 (1920×1200, 16:10)
  async function downloadCertificatePNG() {
    const studentName = $("cert-name-input").value.trim();
    if (!studentName) {
      $("cert-feedback").textContent = "이름을 먼저 입력해 주세요!";
      $("cert-name-input").focus();
      return;
    }
    if (!state.hasSignature) {
      $("cert-feedback").textContent = "서명 칸에 손가락이나 마우스로 서명해 주세요!";
      return;
    }

    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.all([
          document.fonts.load('36px "Jua"'),
          document.fonts.load('24px "Poor Story"')
        ]);
        await document.fonts.ready;
      } catch (_) {}
    }

    const W = 1920;
    const H = 1200;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1) 핑크 모눈 배경
    ctx.fillStyle = "#FCD5E5";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    for (let x = 0; x <= W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 2) 외곽 Y2K 창 프레임 + 그림자
    const fx = 64;
    const fy = 56;
    const fw = W - 128;
    const fh = H - 112;
    ctx.fillStyle = "#1E202C";
    roundRect(ctx, fx + 12, fy + 12, fw, fh, 18);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, fx, fy, fw, fh, 18);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#1E202C";
    ctx.stroke();

    // 창 헤더 바 (레몬색)
    ctx.save();
    roundRect(ctx, fx, fy, fw, 76, 18);
    ctx.clip();
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(fx, fy, fw, 76);
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(fx, fy + 76);
    ctx.lineTo(fx + fw, fy + 76);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#1E202C";
    ctx.stroke();

    ctx.fillStyle = "#1E202C";
    ctx.font = '38px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`${APP_DATA.schoolName} · ${APP_DATA.promiseName} 다짐서`, fx + 34, fy + 38);

    // 창 컨트롤 버튼 (_, □, ×)
    ["_", "□", "×"].forEach((sym, i) => {
      const bx = fx + fw - 166 + i * 48;
      const by = fy + 18;
      ctx.fillStyle = "#FFFFFF";
      roundRect(ctx, bx, by, 40, 40, 6);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, 40, 40);
      ctx.fillStyle = "#1E202C";
      ctx.font = 'bold 24px "DungGeunMo", monospace';
      ctx.textAlign = "center";
      ctx.fillText(sym, bx + 20, by + 21);
    });

    // 핑크 내부 테두리
    ctx.strokeStyle = "#FCD5E5";
    ctx.lineWidth = 8;
    roundRect(ctx, fx + 24, fy + 100, fw - 48, fh - 124, 12);
    ctx.stroke();

    // 3) 상단: 교표 + 제목 + 배지 5개
    const loadImg = (src) =>
      new Promise((resolve) => {
        if (!src) return resolve(null);
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = src;
      });
    const [emblemImg, ...badgeImgs] = await Promise.all([
      loadImg(APP_DATA.schoolEmblem && APP_DATA.schoolEmblem.image),
      ...APP_DATA.values.map((v) => loadImg(v.badge && v.badge.image))
    ]);

    const headY = fy + 190;
    const embX = fx + 110;
    ctx.save();
    ctx.beginPath();
    ctx.arc(embX, headY, 56, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    if (emblemImg) {
      ctx.clip();
      ctx.drawImage(emblemImg, embX - 50, headY - 50, 100, 100);
    } else {
      ctx.fillStyle = "#4B5563";
      ctx.font = '30px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText((APP_DATA.schoolEmblem && APP_DATA.schoolEmblem.label) || "교표", embX, headY + 2);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(embX, headY, 56, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#1E202C";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#DB2777";
    ctx.font = '32px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.fillText(`${APP_DATA.schoolName} · 크루 데뷔 임명장`, fx + 195, headY - 26);

    ctx.fillStyle = "#1E202C";
    ctx.font = '62px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.fillText(APP_DATA.promiseName, fx + 195, headY + 28);

    // 모은 배지 5개 (투명 배경 흰 칼선 스티커 그대로)
    APP_DATA.values.forEach((v, i) => {
      const cx = fx + fw - 455 + i * 96;
      const cy = headY - 6;
      const size = 86;
      const bx = cx - size / 2;
      const by = cy - size / 2;
      const earned = state.earned.has(v.id);
      const im = badgeImgs[i];

      if (im) {
        ctx.save();
        if (!earned) ctx.filter = "grayscale(100%)";
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(im, bx, by, size, size);
        ctx.filter = "none";
        ctx.restore();
      } else {
        ctx.fillStyle = earned ? v.headerBg : "#E5E7EB";
        ctx.beginPath();
        ctx.arc(cx, cy, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = earned ? "#1E202C" : "#6B7280";
        ctx.stroke();
        ctx.fillStyle = earned ? "#1E202C" : "#6B7280";
        ctx.font = '18px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(v.name, cx, cy + 2);
      }
    });

    ctx.fillStyle = "#6B7280";
    ctx.font = '15px "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(APP_DATA.badgeCredit || "배지 그림: 생성형 AI로 제작", fx + fw - 38, headY + 56);

    // 점선 구분선
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "#1E202C";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fx + 52, fy + 272);
    ctx.lineTo(fx + fw - 52, fy + 272);
    ctx.stroke();
    ctx.restore();

    // 4) 가치별 약속 15개 (5열 × 3개)
    const gridX = fx + 52;
    const gridY = fy + 298;
    const gridW = fw - 104;
    const gap = 18;
    const colW = (gridW - gap * 4) / 5;
    const colH = 445;

    APP_DATA.values.forEach((v, i) => {
      const x = gridX + i * (colW + gap);
      ctx.fillStyle = "#FFFDF9";
      roundRect(ctx, x, gridY, colW, colH, 12);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#1E202C";
      ctx.stroke();

      ctx.save();
      roundRect(ctx, x, gridY, colW, 56, 12);
      ctx.clip();
      ctx.fillStyle = v.headerBg;
      ctx.fillRect(x, gridY, colW, 56);
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(x, gridY + 56);
      ctx.lineTo(x + colW, gridY + 56);
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = "#1E202C";
      ctx.font = '30px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(`${v.num} ${v.name}`, x + colW / 2, gridY + 30);

      ctx.textAlign = "left";
      ctx.font = '23px "Poor Story", "Gowun Dodum", "Malgun Gothic", sans-serif';
      let py = gridY + 86;
      v.pledges.forEach((p, idx) => {
        py = drawWrappedText(ctx, `${idx + 1}. ${p.text}`, x + 16, py, colW - 32, 28, 5) + 14;
      });
    });

    // 5) 다짐 문구 바
    const vowY = gridY + colH + 26;
    const vowH = 82;
    ctx.fillStyle = "#FEF08A";
    roundRect(ctx, gridX, vowY, gridW, vowH, 12);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#1E202C";
    ctx.stroke();

    ctx.fillStyle = "#1E202C";
    ctx.font = '29px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(formatTemplate(APP_DATA.vowStatement), W / 2, vowY + vowH / 2 + 2);

    // 6) 날짜 / 이름 / 서명
    const signY = vowY + vowH + 28;
    const boxH = 112;
    const dateW = 390;
    const nameW = 420;
    const sigW = gridW - dateW - nameW - 48;

    // 날짜
    ctx.fillStyle = "#F9FAFB";
    roundRect(ctx, gridX, signY, dateW, boxH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6B7280";
    ctx.font = '22px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("다짐한 날", gridX + 20, signY + 30);
    ctx.fillStyle = "#1E202C";
    ctx.font = '38px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(getTodayLabel(), gridX + dateW / 2, signY + 74);

    // 이름
    const nameX = gridX + dateW + 24;
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, nameX, signY, nameW, boxH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6B7280";
    ctx.font = '22px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("이름", nameX + 20, signY + 30);
    ctx.fillStyle = "#1E202C";
    ctx.font = '40px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(studentName, nameX + nameW / 2, signY + 74);

    // 서명
    const sigX = nameX + nameW + 24;
    ctx.fillStyle = "#FFFFFF";
    roundRect(ctx, sigX, signY, sigW, boxH, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6B7280";
    ctx.font = '22px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("서명", sigX + 20, signY + 30);

    const sigCanvas = $("signature-canvas");
    ctx.drawImage(sigCanvas, sigX + 18, signY + 36, sigW - 36, boxH - 42);

    // 출처 하단 표기
    ctx.fillStyle = "#6B7280";
    ctx.font = '20px "Poor Story", "Gowun Dodum", "Malgun Gothic", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(APP_DATA.guidelineCredit, W / 2, fy + fh - 32);

    // PNG 다운로드
    const link = document.createElement("a");
    link.download = `${APP_DATA.schoolName}_AI에듀테크_약속_다짐서.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    sfxFanfare();
    $("cert-feedback").textContent = "다짐서 PNG를 내려받았어요!";
  }

  // 전체 초기화 (메모리 상태 비우기)
  function resetAll(clearSigFn) {
    state.earned.clear();
    state.checkedMap = {};
    state.currentValueIndex = 0;
    $("cert-name-input").value = "";
    $("cert-feedback").textContent = "";
    clearSigFn();
    $("modal-reset").hidden = true;
    $("modal-badge").hidden = true;
    showScreen("start");
  }

  // 9. 인쇄용 스티커 2종 렌더링
  function renderStickers() {
    $("stickers-win-title").textContent = `${APP_DATA.schoolName} · 인쇄용 스티커 2종`;
    $("np-school-name").textContent = APP_DATA.schoolName;
    $("np-promise-name").textContent = APP_DATA.promiseName;
    $("stickers-feedback").textContent = "";

    const embImg = $("np-emblem-img");
    if (APP_DATA.schoolEmblem && APP_DATA.schoolEmblem.image) {
      embImg.src = APP_DATA.schoolEmblem.image;
      embImg.alt = `${APP_DATA.schoolName} 교표`;
    }

    // 1. 디벗 부착용 이름표 아래 줄: 배지 5개 + 가치 이름
    const npRow = $("np-badges-row");
    npRow.innerHTML = "";
    APP_DATA.values.forEach((v) => {
      const item = document.createElement("div");
      item.className = "np-badge-item";
      const im = document.createElement("img");
      im.src = v.badge.image;
      im.alt = `${v.name} 배지`;
      const label = document.createElement("span");
      label.className = "np-badge-label";
      label.textContent = v.name;
      item.appendChild(im);
      item.appendChild(label);
      npRow.appendChild(item);
    });

    // 2. 실천 점검용 스티커 (5종 × 6줄 = 30개)
    const a4Grid = $("a4-badge-grid");
    a4Grid.innerHTML = "";
    for (let r = 0; r < 6; r++) {
      APP_DATA.values.forEach((v) => {
        const im = document.createElement("img");
        im.src = v.badge.image;
        im.alt = `${v.name} 스티커`;
        a4Grid.appendChild(im);
      });
    }
  }

  // 스티커 2종 각각 고해상도 PNG로 내려받기
  async function downloadStickersPNG() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.all([
          document.fonts.load('40px "Jua"'),
          document.fonts.load('24px "Gowun Dodum"')
        ]);
        await document.fonts.ready;
      } catch (_) {}
    }

    const loadImg = (src) =>
      new Promise((resolve) => {
        if (!src) return resolve(null);
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = src;
      });

    const [emblemImg, ...badgeImgs] = await Promise.all([
      loadImg(APP_DATA.schoolEmblem && APP_DATA.schoolEmblem.image),
      ...APP_DATA.values.map((v) => loadImg(v.badge && v.badge.image))
    ]);

    // [1] 디벗 부착용 가로형 이름표 PNG (1800 × 680)
    const npCanvas = document.createElement("canvas");
    npCanvas.width = 1800;
    npCanvas.height = 680;
    const nctx = npCanvas.getContext("2d");

    nctx.fillStyle = "#FFFFFF";
    nctx.fillRect(0, 0, 1800, 680);

    // 외곽 테두리
    nctx.fillStyle = "#FFFFFF";
    roundRect(nctx, 28, 28, 1744, 624, 34);
    nctx.fill();
    nctx.lineWidth = 8;
    nctx.strokeStyle = "#1E202C";
    nctx.stroke();

    // 교표
    const ex = 152, ey = 148, er = 72;
    nctx.save();
    nctx.beginPath();
    nctx.arc(ex, ey, er, 0, Math.PI * 2);
    nctx.closePath();
    nctx.fillStyle = "#FFFFFF";
    nctx.fill();
    if (emblemImg) {
      nctx.clip();
      nctx.drawImage(emblemImg, ex - 66, ey - 66, 132, 132);
    }
    nctx.restore();
    nctx.beginPath();
    nctx.arc(ex, ey, er, 0, Math.PI * 2);
    nctx.lineWidth = 6;
    nctx.strokeStyle = "#1E202C";
    nctx.stroke();

    // 학교명 & 약속 이름
    nctx.textAlign = "left";
    nctx.textBaseline = "middle";
    nctx.fillStyle = "#1E3A8A";
    nctx.font = '38px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    nctx.fillText(APP_DATA.schoolName, 260, 114);
    nctx.fillStyle = "#1E202C";
    nctx.font = '56px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    nctx.fillText(APP_DATA.promiseName, 260, 176);

    // 손으로 쓸 빈칸 박스
    nctx.fillStyle = "#F9FAFB";
    roundRect(nctx, 940, 96, 770, 104, 18);
    nctx.fill();
    nctx.lineWidth = 5;
    nctx.strokeStyle = "#1E202C";
    nctx.stroke();
    nctx.fillStyle = "#1E202C";
    nctx.font = '44px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
    nctx.textAlign = "center";
    nctx.fillText("__학년 __반 __번 이름______", 1325, 149);

    // 구분 점선
    nctx.save();
    nctx.setLineDash([14, 12]);
    nctx.strokeStyle = "#CBD5E1";
    nctx.lineWidth = 5;
    nctx.beginPath();
    nctx.moveTo(76, 250);
    nctx.lineTo(1724, 250);
    nctx.stroke();
    nctx.restore();

    // 아래 줄: 배지 5개 + 가치 이름
    const slotW = (1724 - 76) / 5;
    APP_DATA.values.forEach((v, i) => {
      const cx = 76 + slotW * i + slotW / 2;
      const im = badgeImgs[i];
      if (im) {
        nctx.drawImage(im, cx - 120, 278, 240, 240);
      }
      nctx.fillStyle = "#1E202C";
      nctx.font = '42px "Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
      nctx.textAlign = "center";
      nctx.fillText(v.name, cx, 558);
    });

    nctx.fillStyle = "#6B7280";
    nctx.font = '22px "Gowun Dodum", "Malgun Gothic", sans-serif';
    nctx.textAlign = "right";
    nctx.fillText("배지 그림: 생성형 AI로 제작", 1732, 620);

    const link1 = document.createElement("a");
    link1.download = `${APP_DATA.schoolName}_디벗_부착용_이름표.png`;
    link1.href = npCanvas.toDataURL("image/png");
    link1.click();

    // [2] 실천 점검용 스티커 A4 시트 PNG (1654 × 2339, 5×6 = 30개)
    const a4Canvas = document.createElement("canvas");
    a4Canvas.width = 1654;
    a4Canvas.height = 2339;
    const actx = a4Canvas.getContext("2d");

    // 흰 칼선이 잘 보이도록 연한 회색 단색 배경
    actx.fillStyle = "#E5E7EB";
    actx.fillRect(0, 0, 1654, 2339);

    const padX = 64;
    const padTop = 74;
    const padBottom = 110;
    const cellW = (1654 - padX * 2) / 5;
    const cellH = (2339 - padTop - padBottom) / 6;
    const iconSize = Math.min(cellW, cellH) * 0.9;

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 5; c++) {
        const im = badgeImgs[c];
        if (im) {
          const x = padX + c * cellW + (cellW - iconSize) / 2;
          const y = padTop + r * cellH + (cellH - iconSize) / 2;
          actx.drawImage(im, x, y, iconSize, iconSize);
        }
      }
    }

    actx.fillStyle = "#4B5563";
    actx.font = '32px "Gowun Dodum", "Malgun Gothic", sans-serif';
    actx.textAlign = "center";
    actx.textBaseline = "middle";
    actx.fillText("배지 그림: 생성형 AI로 제작", 1654 / 2, 2339 - 52);

    setTimeout(() => {
      const link2 = document.createElement("a");
      link2.download = `${APP_DATA.schoolName}_실천점검_스티커_A4.png`;
      link2.href = a4Canvas.toDataURL("image/png");
      link2.click();
    }, 350);

    sfxFanfare();
    $("stickers-feedback").textContent = "스티커 2종 PNG를 각각 내려받았어요!";
  }

  // 이벤트 바인딩
  function bindEvents(clearSigFn) {
    $("btn-start").addEventListener("click", () => {
      sfxClick();
      showScreen("hub");
    });

    $("btn-open-stickers").addEventListener("click", () => {
      sfxClick();
      showScreen("stickers");
    });

    $("btn-open-comics").addEventListener("click", () => {
      sfxClick();
      showScreen("comics");
    });

    $("btn-open-missions").addEventListener("click", () => {
      sfxClick();
      showScreen("missions");
    });

    $("btn-open-cert-example").addEventListener("click", () => {
      sfxClick();
      state.certPreviewMode = true;
      showScreen("certificate");
    });

    $("btn-cert-back").addEventListener("click", () => {
      sfxClick();
      if (state.certPreviewMode) {
        exitCertPreview();
        showScreen("start");
      } else {
        showScreen("hub");
      }
    });

    $("btn-comics-back").addEventListener("click", () => {
      sfxClick();
      state.comicPreviewMode = false;
      showScreen("start");
    });

    $("btn-missions-back").addEventListener("click", () => {
      sfxClick();
      state.missionPreviewMode = false;
      showScreen("start");
    });

    $("btn-comic-preview-back").addEventListener("click", () => {
      sfxClick();
      stopComicPlayback();
      state.comicPreviewMode = false;
      showScreen("comics");
    });

    $("btn-stickers-back").addEventListener("click", () => {
      sfxClick();
      showScreen("start");
    });

    $("btn-print-stickers").addEventListener("click", () => {
      sfxClick();
      window.print();
    });

    $("btn-save-stickers-png").addEventListener("click", downloadStickersPNG);

    function toggleSound() {
      state.soundOn = !state.soundOn;
      syncSoundButtons();
      if (state.soundOn) sfxClick();
      if (state.currentScreen === "comic" && typeof state.comicCutHandler === "function") {
        state.comicCutHandler();
      }
    }
    $("btn-global-sound").addEventListener("click", toggleSound);

    $("btn-taskbar-home").addEventListener("click", () => {
      sfxClick();
      showScreen("hub");
    });

    $("btn-taskbar-cert").addEventListener("click", () => {
      sfxClick();
      showScreen("certificate");
    });

    $("btn-open-cert").addEventListener("click", () => {
      sfxClick();
      showScreen("certificate");
    });

    document.querySelectorAll("[data-nav='hub']").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfxClick();
        showScreen("hub");
      });
    });

    // 단계 이동 (만화 화면은 6초 자동 진행, 건너뛰기 버튼 없음)

    $("btn-explain-prev").addEventListener("click", () => {
      sfxClick();
      const v = APP_DATA.values[state.currentValueIndex];
      if (hasComic(v)) {
        renderComic(v);
        showScreen("comic");
      } else {
        showScreen("hub");
      }
    });

    $("btn-explain-next").addEventListener("click", () => {
      sfxClick();
      const v = APP_DATA.values[state.currentValueIndex];
      if (hasMission(v)) {
        renderMission(v, false);
        showScreen("mission");
      } else {
        renderPledge(v);
        showScreen("pledge");
      }
    });

    $("btn-mission-prev").addEventListener("click", () => {
      sfxClick();
      if (state.missionPreviewMode) {
        state.missionPreviewMode = false;
        showScreen("missions");
        return;
      }
      const v = APP_DATA.values[state.currentValueIndex];
      renderExplain(v);
      showScreen("explain");
    });

    $("btn-pledge-prev").addEventListener("click", () => {
      sfxClick();
      const v = APP_DATA.values[state.currentValueIndex];
      if (hasMission(v)) {
        renderMission(v, false);
        showScreen("mission");
      } else {
        renderExplain(v);
        showScreen("explain");
      }
    });

    $("btn-claim-badge").addEventListener("click", () => {
      sfxClick();
      const v = APP_DATA.values[state.currentValueIndex];
      openBadgePopup(v);
    });

    $("btn-badge-continue").addEventListener("click", () => {
      sfxClick();
      $("modal-badge").hidden = true;
      if (state.earned.size === APP_DATA.values.length) {
        showScreen("certificate");
      } else {
        showScreen("hub");
      }
    });

    $("btn-download-png").addEventListener("click", downloadCertificatePNG);

    $("btn-reset-all").addEventListener("click", () => {
      sfxClick();
      $("modal-reset").hidden = false;
    });

    $("btn-reset-cancel").addEventListener("click", () => {
      sfxClick();
      $("modal-reset").hidden = true;
    });

    $("btn-reset-confirm").addEventListener("click", () => {
      sfxClick();
      resetAll(clearSigFn);
    });
  }

  // 앱 시작
  initStartScreen();
  const { clearCanvas } = initSignatureCanvas();
  bindEvents(clearCanvas);
  renderTaskbar();
})();
