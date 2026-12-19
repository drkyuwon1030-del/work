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
      mission: null,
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
      mission: null,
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
      mission: null,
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
      mission: null,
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
      mission: null,
      pledges: [
        { text: "디벗과 에듀테크를 써도 되는 범위를 선생님께 미리 안내받겠습니다.", cite: "(활용 전·40쪽)" },
        { text: "결과물을 만들 때 가져온 자료의 출처를 정직하게 밝히고 표시하겠습니다.", cite: "(활용 중·40쪽)" },
        { text: "가져온 자료의 출처와 내가 스스로 생각한 부분을 구분하여 밝히겠습니다.", cite: "(활용 후·41쪽)" }
      ],
      badgeMessage: "투명성 배지를 받았어요!"
    }
  ]
};
