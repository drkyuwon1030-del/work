// ============================================================
// [이 파일만 고치면 앱 안의 모든 글자·그림·약속이 바뀝니다]
// 이름, 서명, 진행 상황은 어디에도 저장하거나 전송하지 않습니다.
// 그림·음성 경로는 맨 앞에 "/" 없이 상대 경로로 적어 주세요.
// 예: "images/school_logo.png", "images/comic_01.png"
// ============================================================

const APP_DATA = {
  // 1) 학교 및 앱 기본 정보
  schoolName: "서울무학초등학교",
  promiseName: "AI·에듀테크 활용 약속",
  appSubtitle: "크루 데뷔 연습실",
  guidelineCredit:
    "서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」을 바탕으로 만들었습니다.",

  // 배경 그림 (상대 경로, 맨 앞 "/" 없음)
  bgImage: "images/bg_practice_studio.jpg",
  bgCredit: "배경 그림: 생성형 AI로 제작",
  badgeCredit: "배지 그림: 생성형 AI로 제작",

  // 교표 그림 (비워 두면 회색 자리에 '교표' 글자만 표시)
  schoolEmblem: {
    label: "교표",
    image: "images/muhak_emblem.png",
    isAiGenerated: true // 고화질 복원본 ('생성형 AI로 제작' 표기)
  },

  // 시작 화면 안내 문구
  startLead:
    "5대 핵심 가치를 하나씩 익히고 배지 5개를 모으면 나만의 다짐서가 완성돼요!",
  privacyNote:
    "※ 이름·서명·진행 상황은 어디에도 저장되거나 전송되지 않아요.",

  // 다짐서 하단 다짐 문구
  vowStatement:
    "나는 {schoolName}의 멋진 디지털 크루로서, 위 5대 핵심 가치 15가지 {promiseName}을 소중히 지킬 것을 다짐합니다.",

  // 2) 5대 핵심 가치 (만화 → 설명 → 미션 → 약속 순서)
  // ※ comicImages가 비어 있거나 mission이 null이면 자동으로 건너뛰고 설명부터 시작합니다.
  values: [
    {
      id: "agency",
      num: "01",
      name: "주도성",
      themeClass: "theme-mint",
      headerBg: "#2DD4BF",
      accentColor: "#2DD4BF",
      softBg: "#E6FFF9",
      spotPos: { left: "34.6%", top: "86%" }, // 아래-왼쪽 민트 발판
      // 배지 그림 (비워 두면 회색 자리에 가치 이름만 표시)
      badge: {
        image: "images/badge_agency.png",
        isAiGenerated: true
      },
      // 4컷 만화 그림 (비워 두면 건너뜀)
      comic: {
        images: [
          "images/agency_comic_1.jpg",
          "images/agency_comic_2.jpg",
          "images/agency_comic_3.jpg",
          "images/agency_comic_4.jpg"
        ],
        isAiGenerated: true,
        credit: "그림·목소리: 생성형 AI로 제작",
        dialogues: [
          {
            speaker: "지민",
            text: "오늘 발표 과제, 디벗으로 멋지게 해 볼까?",
            audio: "audio/agency_comic_1.wav",
            bubble: { left: "50%", top: "3.5%", tailLeft: "50%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "지민",
            text: "귀찮은데, 그냥 바로 검색부터 해 버릴까?",
            audio: "audio/agency_comic_2.wav",
            bubble: { left: "52%", top: "3%", tailLeft: "54%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "서준",
            text: "잠깐! 먼저 네 생각부터 적어 보면 어때?",
            audio: "audio/agency_comic_3.wav",
            bubble: { left: "56%", top: "3.5%", tailLeft: "76%", speakerBg: "#FEF08A" }
          },
          {
            speaker: "지민",
            text: "아하! 내 생각을 적은 뒤에 디벗을 쓰자!",
            audio: "audio/agency_comic_4.wav",
            bubble: { left: "44%", top: "2.5%", tailLeft: "46%", speakerBg: "#E9D5FF" }
          }
        ]
      },
      // 설명
      description: "기술은 도구일 뿐, 생각하고 판단하는 주인은 나예요.",
      descriptionSource: "근거: 5대 핵심 가치 · 15쪽",
      // 상황 미션 (null이면 건너뜀)
      mission: {
        type: "order",
        title: "AI 쓰기 전 내 생각 잠금 풀기",
        situation: "과학 시간, \"우리 동네 숲을 지키는 방법\"을 발표하려고 디벗 AI 도우미를 켰어요.",
        instruction: "내가 먼저 생각하고 판단하는 주인이 되려면 어떤 차례로 해야 할지 순서대로 눌러요.",
        appTitle: "디벗 AI 학습 도우미 · 질문 잠금 화면",
        hint: "AI에게 먼저 묻기 전에 내 생각을 먼저 적어 두고, AI가 알려 준 답도 꼭 다시 확인해 봐요.",
        lesson: "기술은 도구일 뿐이에요. 디벗을 쓰기 전 스스로 먼저 생각하고, 찾은 정보도 책이나 선생님께 다시 확인해요.",
        items: [
          { id: "m1-a", emoji: "📚", text: "AI 답이 맞는지 교과서나 선생님께 확인하기", order: 3 },
          { id: "m1-b", emoji: "📝", text: "공책에 내 생각을 1~2줄 먼저 적기", order: 1 },
          { id: "m1-c", emoji: "🎤", text: "내 말로 정리해 발표 자료 완성하기", order: 4 },
          { id: "m1-d", emoji: "🔎", text: "궁금한 점을 콕 집어 AI에 질문하기", order: 2 }
        ]
      },
      // 약속 3개
      pledges: [
        { text: "디벗과 에듀테크를 쓰기 전, 스스로 먼저 생각하는 시간을 갖겠습니다.", cite: "(활용 전·40쪽)" },
        { text: "찾은 정보가 맞는지 책이나 선생님께 여쭤보며 다시 확인하겠습니다.", cite: "(활용 중·40쪽)" },
        { text: "디벗을 쓸 때 학습 목적과 오락 목적을 스스로 분명히 구분하고 자제하겠습니다.", cite: "(활용 후·41쪽)" }
      ],
      badgeMessage: "주도성 배지를 받았어요!"
    },
    {
      id: "purpose",
      num: "02",
      name: "합목적성",
      themeClass: "theme-lemon",
      headerBg: "#FACC15",
      accentColor: "#FACC15",
      softBg: "#FFFCE0",
      spotPos: { left: "77%", top: "68%" }, // 위-오른쪽 레몬 발판
      badge: {
        image: "images/badge_purpose.png",
        isAiGenerated: true
      },
      comic: {
        images: [
          "images/purpose_comic_1.jpg",
          "images/purpose_comic_2.jpg",
          "images/purpose_comic_3.jpg",
          "images/purpose_comic_4.jpg"
        ],
        isAiGenerated: true,
        credit: "그림·목소리: 생성형 AI로 제작",
        dialogues: [
          {
            speaker: "지민",
            text: "디벗으로 오늘 공부 자료를 찾아봐야지!",
            audio: "audio/purpose_comic_1.wav",
            bubble: { left: "50%", top: "3%", tailLeft: "50%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "지민",
            text: "잠깐만 딴 게임 화면으로 바꿔 볼까?",
            audio: "audio/purpose_comic_2.wav",
            bubble: { left: "52%", top: "3%", tailLeft: "52%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "서준",
            text: "안 돼! 디벗은 수업 공부 도구잖아.",
            audio: "audio/purpose_comic_3.wav",
            bubble: { left: "56%", top: "3%", tailLeft: "76%", speakerBg: "#FEF08A" }
          },
          {
            speaker: "지민",
            text: "맞아! 수업 목표에만 집중해서 쓸게.",
            audio: "audio/purpose_comic_4.wav",
            bubble: { left: "44%", top: "2.5%", tailLeft: "46%", speakerBg: "#E9D5FF" }
          }
        ]
      },
      description: "나의 배움과 성장에 도움이 될 때에만 바르게 써요.",
      descriptionSource: "근거: 5대 핵심 가치 · 15쪽",
      mission: {
        type: "dismiss_notifications",
        previewEmoji: "🔕",
        title: "공부와 상관없는 알림 닫기",
        situation: "수학 분수 문제를 푸는 중, 디벗 화면 오른쪽에 알림이 한꺼번에 떴어요.",
        instruction: "오늘 공부와 상관없는 알림만 오른쪽 ✕ 버튼을 눌러 닫아요.",
        appTitle: "수학 시간 · 디벗 알림 센터",
        hint: "수업이나 학교 안내가 아닌 놀이·추천 영상·쇼핑 광고 알림만 골라 닫아 보세요.",
        lesson: "디벗은 공부 도구예요. 단순한 재미나 호기심으로 다른 화면을 열지 않고, 오늘 학습 목표에 맞게 바르게 써요.",
        items: [
          { id: "m2-1", emoji: "🎮", text: "\"새 펫 꾸미기 이벤트! 지금 접속하면 코인 2배\"", shouldClose: true },
          { id: "m2-2", emoji: "💬", text: "\"학급 톡: 내일 준비물 안내가 올라왔어요\"", shouldClose: false },
          { id: "m2-3", emoji: "🎬", text: "\"추천 영상: 3분 만에 웃겨 주는 고양이 모음\"", shouldClose: true },
          { id: "m2-4", emoji: "📐", text: "\"오늘 배운 분수 퀴즈가 도착했어요\"", shouldClose: false },
          { id: "m2-5", emoji: "🛍️", text: "\"친구들이 많이 본 캐릭터 필통 신상 구경하기\"", shouldClose: true }
        ]
      },
      pledges: [
        { text: "디벗과 에듀테크는 공부 도구이므로 수업 목적으로만 사용하겠습니다.", cite: "(활용 전·40쪽)" },
        { text: "단순한 재미나 호기심이 아니라, 오늘 학습 목표에 맞게 활용하겠습니다.", cite: "(활용 중·40쪽)" },
        { text: "학습 목적 없이 무분별하게 사용하지 않도록 하겠습니다.", cite: "(활용 후·41쪽)" }
      ],
      badgeMessage: "합목적성 배지를 받았어요!"
    },
    {
      id: "inclusion",
      num: "03",
      name: "포용성",
      themeClass: "theme-lavender",
      headerBg: "#A78BFA",
      accentColor: "#A78BFA",
      softBg: "#F4EEFF",
      spotPos: { left: "50%", top: "68%" }, // 위-가운데 라벤더 발판
      badge: {
        image: "images/badge_inclusion.png",
        isAiGenerated: true
      },
      comic: {
        images: [
          "images/inclusion_comic_1.jpg",
          "images/inclusion_comic_2.jpg",
          "images/inclusion_comic_3.jpg",
          "images/inclusion_comic_4.jpg"
        ],
        isAiGenerated: true,
        credit: "그림·목소리: 생성형 AI로 제작",
        dialogues: [
          {
            speaker: "지민",
            text: "모둠 활동 시작! 나부터 빨리 해 볼까?",
            audio: "audio/inclusion_comic_1.wav",
            bubble: { left: "48%", top: "3%", tailLeft: "48%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "서준",
            text: "어라… 나는 어디를 눌러야 하지?",
            audio: "audio/inclusion_comic_2.wav",
            bubble: { left: "56%", top: "3%", tailLeft: "76%", speakerBg: "#FEF08A" }
          },
          {
            speaker: "지민",
            text: "혼자만 하지 말고 같이 도와줘야겠어!",
            audio: "audio/inclusion_comic_3.wav",
            bubble: { left: "44%", top: "3%", tailLeft: "36%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "서준",
            text: "고마워! 덕분에 나도 같이 할 수 있어.",
            audio: "audio/inclusion_comic_4.wav",
            bubble: { left: "56%", top: "2.5%", tailLeft: "72%", speakerBg: "#FEF08A" }
          }
        ]
      },
      description: "누구도 소외되지 않고 친구들과 함께 참여하고 배워요.",
      descriptionSource: "근거: 5대 핵심 가치 · 15쪽",
      mission: {
        type: "rewrite_chat",
        previewEmoji: "💬",
        title: "속상한 말을 친절한 말로 바꾸기",
        situation: "모둠 발표 자료를 만드는 중, 한 친구가 사진 올리는 버튼을 못 찾아서 늦어지고 있어요.",
        instruction: "내 입력창의 답답한 말을 지우고, 친구를 돕고 함께하는 따뜻한 문장을 골라 고쳐 써요.",
        appTitle: "모둠 활동 채팅방",
        friendMessage: "나 사진 올리는 버튼이 어딨는지 모르겠어… 조금만 기다려 줘.",
        initialDraft: "아 왜 이렇게 느려? 비켜 봐, 내가 빨리 다 할게.",
        hint: "친구를 빼거나 대신해 주기보다, 친구도 직접 해 볼 수 있게 도와주는 말을 골라 보세요.",
        lesson: "누구도 소외되지 않고 함께 배워요. 디벗 사용이 어려운 친구가 있으면 기꺼이 도와주며 같이 성장해요.",
        items: [
          { id: "m3-1", emoji: "🏃", text: "\"시간 없으니까 이번엔 그냥 구경만 하고 있어.\"", correct: false },
          { id: "m3-2", emoji: "🤝", text: "\"어디가 어려워? 내가 옆에서 천천히 같이 눌러 볼게!\"", correct: true },
          { id: "m3-3", emoji: "🤫", text: "\"안 되면 선생님 오실 때까지 가만히 기다려.\"", correct: false },
          { id: "m3-4", emoji: "⚡", text: "\"내가 화면 공유로 대신 넣어 줄 테니 말만 해.\"", correct: false }
        ]
      },
      pledges: [
        { text: "선생님·친구와 함께 협력하며 사용할 자세를 미리 준비하겠습니다.", cite: "(활용 전·40쪽)" },
        { text: "디벗과 에듀테크 사용이 어려운 친구를 기꺼이 함께 도와주겠습니다.", cite: "(활용 중·40쪽)" },
        { text: "나 혼자만 잘하려 하지 않고 친구들과 함께 성장하도록 노력하겠습니다.", cite: "(활용 후·41쪽)" }
      ],
      badgeMessage: "포용성 배지를 받았어요!"
    },
    {
      id: "safety",
      num: "04",
      name: "안전성",
      themeClass: "theme-pink",
      headerBg: "#F472B6",
      accentColor: "#F472B6",
      softBg: "#FFEBF5",
      spotPos: { left: "23%", top: "68%" }, // 위-왼쪽 핑크 발판
      badge: {
        image: "images/badge_safety.png",
        isAiGenerated: true
      },
      comic: {
        images: [
          "images/safety_comic_1.jpg",
          "images/safety_comic_2.jpg",
          "images/safety_comic_3.jpg",
          "images/safety_comic_4.jpg"
        ],
        isAiGenerated: true,
        credit: "그림·목소리: 생성형 AI로 제작",
        dialogues: [
          {
            speaker: "지민",
            text: "새로운 학습 앱, 빨리 들어가 보고 싶어!",
            audio: "audio/safety_comic_1.wav",
            bubble: { left: "50%", top: "3%", tailLeft: "50%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "지민",
            text: "어? 내 이름이랑 전화번호를 적으래.",
            audio: "audio/safety_comic_2.wav",
            bubble: { left: "48%", top: "3%", tailLeft: "50%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "선생님",
            text: "잠깐! 개인정보는 절대 입력하면 안 돼요.",
            audio: "audio/safety_comic_3.wav",
            bubble: { left: "34%", top: "3%", tailLeft: "86%", maxWidth: "60%", speakerBg: "#BBF7D0" }
          },
          {
            speaker: "지민",
            text: "네! 내 소중한 정보는 꼭 지킬게요.",
            audio: "audio/safety_comic_4.wav",
            bubble: { left: "44%", top: "2.5%", tailLeft: "44%", speakerBg: "#E9D5FF" }
          }
        ]
      },
      description: "몸과 마음, 소중한 내 정보를 위험으로부터 지켜요.",
      descriptionSource: "근거: 5대 핵심 가치 · 15쪽",
      mission: {
        type: "find_privacy",
        previewEmoji: "⭐",
        title: "사진 속 개인정보 찾아 가리기",
        situation: "우리 모둠 작품을 학급 게시판에 올리려고 찍은 사진을 확인하고 있어요.",
        instruction: "사진 속에 보이는 개인정보를 모두 찾아 눌러 별 스티커로 가려요.",
        appTitle: "학급 게시판 · 사진 올리기 전 확인",
        hint: "작품이나 교실 물건은 괜찮아요. 다른 사람이 나를 알아낼 수 있는 이름·번호·계정 정보만 찾아 가려 봐요.",
        lesson: "이름·주소·전화번호와 계정 정보는 소중한 개인정보예요. 남에게 알리지 않고 그대로 드러나지 않게 꼭 지켜요.",
        items: [
          { id: "m4-1", emoji: "🏷️", label: "공책 이름표", text: "4학년 2반 김지민", isPrivate: true, pos: "hotspot-notebook" },
          { id: "m4-2", emoji: "📱", label: "계정 비밀번호 메모", text: "아이디 · 비번 메모", isPrivate: true, pos: "hotspot-tablet" },
          { id: "m4-3", emoji: "📞", label: "집 전화번호", text: "010-1234-5678", isPrivate: true, pos: "hotspot-phone" },
          { id: "m4-4", emoji: "🪴", label: "창가 화분과 연필꽂이", text: "이름 없는 화분", isPrivate: false, pos: "hotspot-plant" },
          { id: "m4-5", emoji: "🎨", label: "무지개 숲 작품", text: "우리 모둠 그림", isPrivate: false, pos: "hotspot-art" }
        ]
      },
      pledges: [
        { text: "이름·주소·전화번호와 계정 정보 같은 개인정보를 남에게 알리지 않고 입력하지 않겠습니다.", cite: "(활용 전·40쪽)" },
        { text: "수업 중에 디벗으로 게임·유튜브·SNS 같은 무관한 콘텐츠를 보지 않겠습니다.", cite: "(활용 중·40쪽)" },
        { text: "불편하거나 이상한 콘텐츠를 보면 선생님이나 부모님께 바로 이야기하겠습니다.", cite: "(활용 후·41쪽)" }
      ],
      badgeMessage: "안전성 배지를 받았어요!"
    },
    {
      id: "transparency",
      num: "05",
      name: "투명성",
      themeClass: "theme-soda",
      headerBg: "#38BDF8",
      accentColor: "#38BDF8",
      softBg: "#E6F8FF",
      spotPos: { left: "65.4%", top: "86%" }, // 아래-오른쪽 소다 발판
      badge: {
        image: "images/badge_transparency.png",
        isAiGenerated: true
      },
      comic: {
        images: [
          "images/transparency_comic_1.jpg",
          "images/transparency_comic_2.jpg",
          "images/transparency_comic_3.jpg",
          "images/transparency_comic_4.jpg"
        ],
        isAiGenerated: true,
        credit: "그림·목소리: 생성형 AI로 제작",
        dialogues: [
          {
            speaker: "지민",
            text: "멋진 사진 찾았다! 발표에 꼭 넣어야지.",
            audio: "audio/transparency_comic_1.wav",
            bubble: { left: "48%", top: "3%", tailLeft: "48%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "지민",
            text: "출처는 빼고 내가 만든 것처럼 낼까?",
            audio: "audio/transparency_comic_2.wav",
            bubble: { left: "52%", top: "3%", tailLeft: "52%", speakerBg: "#E9D5FF" }
          },
          {
            speaker: "서준",
            text: "가져온 자료는 출처를 꼭 밝혀야 해!",
            audio: "audio/transparency_comic_3.wav",
            bubble: { left: "56%", top: "3%", tailLeft: "76%", speakerBg: "#FEF08A" }
          },
          {
            speaker: "지민",
            text: "좋아! 어디서 가져왔는지 정직하게 적자.",
            audio: "audio/transparency_comic_4.wav",
            bubble: { left: "44%", top: "2.5%", tailLeft: "46%", speakerBg: "#E9D5FF" }
          }
        ]
      },
      description: "도구 사용과 자료 출처를 정직하게 밝혀 믿음을 쌓아요.",
      descriptionSource: "근거: 5대 핵심 가치 · 15쪽",
      mission: {
        type: "drag_citation",
        previewEmoji: "🏷️",
        title: "가져온 자료에 출처 붙이기",
        situation: "우주 발표 슬라이드를 다 만들었는데, 사진과 설명의 출처 칸이 아직 비어 있어요.",
        instruction: "아래 출처 딱지를 끌어다 알맞은 발표 카드의 빈 출처 칸에 붙여요. (눌러서 옮길 수도 있어요!)",
        appTitle: "우주 발표 자료 · 슬라이드 편집 창",
        hint: "\"인터넷에서 검색함\"처럼 흐릿한 말 대신, 정확한 누리집·책 쪽수·내가 직접 한 부분을 골라 붙여 봐요.",
        lesson: "결과물을 만들 때는 가져온 자료의 출처를 정직하게 밝히고, 내가 스스로 생각하고 만든 부분도 구분해 표시해요.",
        slots: [
          { id: "saturn", emoji: "🪐", title: "토성 사진 카드", desc: "멋진 토성 고리 사진" },
          { id: "planet_size", emoji: "📏", title: "행성 크기 글 카드", desc: "지구와 목성 크기 비교" },
          { id: "spaceship", emoji: "🚀", title: "직접 그린 우주선 카드", desc: "내가 상상해 그린 우주선" }
        ],
        items: [
          { id: "m5-1", emoji: "🛰️", text: "\"국립과천과학관 누리집 (토성 사진)\"", target: "saturn" },
          { id: "m5-2", emoji: "📖", text: "\"과학 교과서 68쪽 (행성 크기 설명)\"", target: "planet_size" },
          { id: "m5-3", emoji: "✏️", text: "\"내가 직접 그린 그림 (나만의 우주선)\"", target: "spaceship" },
          { id: "m5-4", emoji: "🌐", text: "\"인터넷에서 검색함\"", target: null }
        ]
      },
      pledges: [
        { text: "디벗과 에듀테크를 써도 되는 범위를 선생님께 미리 안내받겠습니다.", cite: "(활용 전·40쪽)" },
        { text: "결과물을 만들 때 가져온 자료의 출처를 정직하게 밝히고 표시하겠습니다.", cite: "(활용 중·40쪽)" },
        { text: "가져온 자료의 출처와 내가 스스로 생각한 부분을 구분하여 밝히겠습니다.", cite: "(활용 후·41쪽)" }
      ],
      badgeMessage: "투명성 배지를 받았어요!"
    }
  ]
};
