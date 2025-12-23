/* ===============================
   0) Utils
================================ */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, num(v)));
const randi = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const nowISO = () => new Date().toISOString();
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const stripEmoji = (str) => {
  const s = String(str ?? "");
  try {
    return s.replace(/[\p{Extended_Pictographic}]/gu, "");
  } catch {
    return s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "");
  }
};

  

const phaseTitle = (t) =>
  ({
    morning: "아침 조례",
    lunch: "점심시간",
    afternoon: "오후 수업",
    homeroom: "종례 시간",
    night: "밤 (단톡방)",
  }[t] || (t || ""));

/* ===============================
   0-1) Storage
================================ */
const STORAGE_KEY = "clear_sky_youth_v1";

const storage = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("저장 실패:", e);
    }
  },
  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};

/* ===============================
   0-2) JSON I/O
================================ */
const io = {
  exportJSON(filename, dataObj) {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  importJSONFile() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";

    return new Promise((resolve, reject) => {
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return reject(new Error("파일이 선택되지 않았습니다."));
        const reader = new FileReader();
        reader.onload = () => {
          try {
            resolve(JSON.parse(String(reader.result || "{}")));
          } catch {
            reject(new Error("JSON 파싱 실패: 파일 형식이 올바르지 않음"));
          }
        };
        reader.onerror = () => reject(new Error("파일 읽기 실패"));
        reader.readAsText(file, "utf-8");
      };
      input.click();
    });
  },
};

/* ===============================
   1) Constants / Data
================================ */
const LIMITS = { study: 500, stress: 100, mental: 100, affection: 100 };

const PHASES = ["morning", "lunch", "afternoon", "homeroom", "night"];
const PHASE_LABEL = {
  morning: "아침",
  lunch: "점심",
  afternoon: "오후",
  homeroom: "종례",
  night: "밤(단톡)",
};

const LOCATIONS = {
  classroom1: "1학년 교실",
  classroom2: "2학년 교실",
  classroom3: "3학년 교실",
  cafeteria: "급식실",
  rooftop: "옥상",
  yard: "운동장",
  infirmary: "보건실",
};

const WEATHER = ["맑음", "흐림", "비", "소나기"];

const PERSONALITIES = [
  { key: "sunny", label: "햇살", tone: "밝은", mod: { chat: 1.25, stressUp: 0.9, studyUp: 0.95 } },
  { key: "leader", label: "리더", tone: "주도", mod: { chat: 1.1, stressUp: 0.95, studyUp: 1.05 } },
  { key: "bold", label: "대담", tone: "직진", mod: { chat: 1.05, stressUp: 0.95, studyUp: 1.0 } },
  { key: "social", label: "사교", tone: "수다", mod: { chat: 1.35, stressUp: 1.0, studyUp: 0.95 } },

  { key: "calm", label: "차분", tone: "담담", mod: { chat: 0.95, stressUp: 0.85, studyUp: 1.05 } },
  { key: "logical", label: "이성", tone: "분석", mod: { chat: 0.85, stressUp: 0.9, studyUp: 1.15 } },
  { key: "nerd", label: "집중", tone: "공부", mod: { chat: 0.8, stressUp: 1.0, studyUp: 1.18 } },
  { key: "perfection", label: "완벽", tone: "강박", mod: { chat: 0.8, stressUp: 1.1, studyUp: 1.12 } },

  { key: "kind", label: "다정", tone: "위로", mod: { chat: 1.1, stressUp: 0.9, studyUp: 1.0 } },
  { key: "romantic", label: "로맨틱", tone: "설렘", mod: { chat: 1.15, stressUp: 1.0, studyUp: 0.95 } },
  { key: "shy", label: "수줍", tone: "소심", mod: { chat: 0.9, stressUp: 1.05, studyUp: 0.95 } },
  { key: "sensitive", label: "예민", tone: "예민", mod: { chat: 0.95, stressUp: 1.15, studyUp: 0.92 } },

  { key: "lazy", label: "느긋", tone: "늘어짐", mod: { chat: 0.95, stressUp: 0.9, studyUp: 0.85 } },
  { key: "funny", label: "개그", tone: "드립", mod: { chat: 1.3, stressUp: 0.98, studyUp: 0.92 } },
  { key: "rebell", label: "반항", tone: "툴툴", mod: { chat: 1.05, stressUp: 1.05, studyUp: 0.95 } },
  { key: "mystery", label: "신비", tone: "짧게", mod: { chat: 0.88, stressUp: 0.98, studyUp: 1.02 } },
];
const DAILY_SCHOOL_LINES = {
  store: [
    "매점에서 가장 빨리 사라지는 건 늘 초코우유였다.",
    "새 음료를 골랐는데, 맛이 미묘해서 다 같이 웃었다.",
    "아이스크림 냉동고 앞에서 30초 고민했다.",
    "과자를 집었다가 다시 내려놓는 손이 너무 진지했다."
  ],
  hallway: [
    "복도 창문으로 들어오는 햇빛이 너무 여름 같았다.",
    "복도에서 다른 반 친구랑 마주쳐서 인사만 하고 지나갔다.",
    "신발 끌리는 소리가 이상하게 크게 들렸다."
  ],
  friends: [
    "“너 오늘 좀 괜찮아 보여.” 그 말 하나에 기분이 풀렸다.",
    "같이 웃고 있는데, 이유는 아무도 모른다.",
    "장난이었는데 서로의 하루를 살렸다."
  ]
};

const CHAT_POOL = {
  comfort: [
    "괜찮아… 오늘은 그냥 같이 있어줄게 🫶",
    "말 안 해도 돼. 여기 있어 🙂",
    "너무 애쓰지 말자… 숨 한번만 크게 쉬어 😮‍💨",
    "내가 옆에 있어. 진짜로.",
    "오늘은 네 편이야. 무조건.",
    "따뜻한 물 마셔… 손도 좀 녹이고 🫖",
    "지금은 버티는 것만으로도 충분해.",
    "괜찮다고 말 안 해도 돼. 그냥 있어줘.",
    "나한테는 솔직해도 돼.",
    "이따가 DM도 가능. 부담 갖지 말고 🫧",
  ],
  persona: {
    kind: [
      "다들 오늘 수고했어 🫶 피곤하면 그냥 잠들어도 돼!",
      "나 물 좀 더 마시고 와… 너희도 물…🚰",
      "오늘 말투들 왜 이렇게 날카로워 ㅠㅠ 우리 좀 부드럽게 가자 🥺",
      "나 지금 간식 먹는데 너희 생각나서…🍪",
      "괜히 마음 무거운 날 있잖아. 오늘이 딱 그래. 근데 괜찮을 거야 🙂",
      "혹시 누가 힘들면… 나 얘기 들어줄게. 진심으로.",
      "오늘은 다들 조금만 자기 편 들자 🫧",
      "내일 아침에 일어나면 기분 좀 나아질 거야. 우리 그거 믿자!",
      "나 지금 이모티콘 고르는 데 3분 씀 ㅋㅋㅋㅋ 🤦‍♀️",
      "잘 자…! 꿈은 평화롭게 꿔라 🌙",
      "너희 오늘 표정 상상됨… 다들 멍…😵‍💫",
      "나 ‘괜찮아’ 말고 다른 말 배우고 싶다… ‘괜찮지 않아도 돼’ 이런 거.",
    ],
    calm: [
      "오늘은 그냥 정리하고 자자. 내일 생각하자.",
      "지금은 판단 보류. 일단 쉬자.",
      "단톡 텐션이 좀 흔들리네. 천천히 가자.",
      "감정 올라오면 10초만 멈추고 숨 쉬자 😮‍💨",
      "오늘 있었던 일은… 내일의 우리에게 맡기자.",
      "불필요한 말 줄이자. 에너지 아껴야 해.",
      "괜찮아. 문제는 정리하면 해결할 수 있어.",
      "지금은 안정이 우선. 각자 루틴 하자.",
      "‘지금’만 넘기면 돼. 나머진 나중에.",
      "정확히 말하면… 아직 확정된 건 없어.",
      "다들 과호흡 오면 물 마시고, 앉고, 호흡 길게.",
      "오늘은 조용히 마무리하자. 굿나잇 🌙",
    ],
    shy: [
      "나… 말해도 돼? ㅠㅠ",
      "다들 너무 빠르게 말해서… 나 따라가기 힘들어…🥲",
      "나 오늘 좀 긴장했어…",
      "ㅋㅋ… 나 이모티콘만 보내도 돼…? 🫥",
      "혹시 내가 이상한 말 했으면 미안…",
      "나 그냥 듣고 있을게…",
      "갑자기 단톡 울리면 심장 놀라 ㅠㅠ",
      "나 오늘 진짜 피곤해서… 먼저 잘게… 미안…",
      "아 그… 내일 얘기해도 돼…? 지금은 머리 하얘짐…",
      "나도… 다들 보고 싶긴 해…(소곤)",
      "이상하게… 오늘은 말이 잘 안 나와.",
      "다들… 싸우지 말고…🥺",
    ],
    logical: [
      "오늘 열심히 했으니 쉬기나 해",
      "감정은 그럴 수 있지. 근데 행동은 계획대로 가자.",
      "현 시점에서 최적해 : 잠.",
      "내일 할 일 목록 3개만 뽑고 끝내자.",
      "지금 논쟁은 비용 대비 이득이 낮음.",
      "다들 과로라 제정신 아니네.",
      "내일 컨디션이 성과를 좌우함. 자자.",
      "에너지는 한정 자원인거 알지? 낭비하지 말자.",
      "지금 결론 내리면 오류 확률 높아.",
      "내일 힘 보충이나 하자",
      "증거 없는 추측은 잠깐 보류하자.",
      "다들 배터리 20% 아래야. 얼른 자",
    ],
    impulsive: [
      "아 나 갑자기 라면 땡김…🍜",
      "야 나 방금 웃긴 짤 봄 ㅋㅋㅋㅋ (상상해줘)",
      "갑자기 뛰고 싶다… 운동장 갈래? (아님 말구)",
      "나 오늘 기분 널뛰기 미쳤어 🤪",
      "헐 지금 생각났는데… 그거 완전 어이없지 않음??",
      "ㅋㅋㅋㅋㅋㅋㅋ 아니 왜 이렇게 다 진지해",
      "나 방금 ‘아 몰라’ 5번 함",
      "내일은 진짜 갓생…(이라고 쓰고 실패 예약)",
      "누가 나 말리면 더 함 😤",
      "야 지금 당장 누가 장난치면 웃을 자신 있음",
      "나 그냥 오늘은 ‘기분파’로 살래",
      "단톡 텐션 올려!! 🔥",
    ],
    bold: [
      "다들 너무 눈치 보지 마. 그냥 하자.",
      "내일은 내가 먼저 움직일게. 따라와.",
      "겁먹지 말자. 우리 생각보다 괜찮아.",
      "필요하면 내가 말할게. 너희는 쉬어.",
      "지금은 버티는 게 이기는 거야.",
      "누가 뭐라 하면 내가 받음. 걱정 ㄴㄴ",
      "자, 오늘은 여기까지. 끝.",
      "불안하면 ‘행동’으로 밀어붙이자.",
      "우리 팀이잖아. 등을 내주면 된다.",
      "좋아. 내일 플랜 짜서 공유할게.",
      "너희 기세 꺾지 마. 계속 가.",
      "굿나잇. 내일 더 세게 간다 💪",
    ],
    curious: [
      "근데… 다들 오늘 ‘그거’ 왜 그런지 생각해봄? 🤔",
      "나 궁금한 거 하나만… (아니다 두 개)",
      "혹시 이거 원인이 뭐라고 생각해?",
      "나 지금 뇌가 질문 모드야 ㅋㅋ",
      "이거 실험하면 결과 어떻게 나올까?",
      "아 갑자기 떠올랐는데… 만약에 말이야…",
      "단톡에서만 묻는다: 너희는 어떻게 생각함?",
      "난 결론보다 과정이 더 재밌어…",
      "혹시 너희도 그 느낌 받았어?",
      "내일 아침에 이 얘기 계속해도 됨? 너무 궁금함",
      "나 지금 호기심 때문에 못 잠 ㅠ",
      "이거 조사해볼까…? (진짜로)",
    ],
    social: [
      "야 다들 오늘 뭐했냐 ㅋㅋㅋㅋ 근황 풀어봐",
      "단톡 조용하면 외로움… 누가 말 좀 🥲",
      "오늘 웃긴 일 없었어? 하나씩만 던져줘",
      "나 지금 수다 모드임. 자는 사람은 내일 읽어~",
      "다들 ‘오늘의 TMI’ 하나씩 내놔",
      "아 이 분위기… 우리 단톡 살아있지? 👀",
      "ㅋㅋㅋㅋ 나 지금 혼자 말하는 느낌이야",
      "내일 단체로 뭐 재밌는 거 하자",
      "야야 사진(상상) 올림 📸",
      "나 단톡 사랑함…(갑자기 고백)",
      "좋아, 오늘은 내가 분위기 담당할게 😎",
      "굿나잇 하기 전에 한 마디씩만~",
    ],
    paranoid: [
      "…나만 뭔가 이상하다고 느껴?",
      "지금 이 타이밍… 너무 우연 같지 않아?",
      "나 불안해서 자꾸 확인하게 됨.",
      "혹시 누가 보고 있는 거 아니야? (진심반 농담반) 👁️",
      "오늘의 공기가… 좀 이상해.",
      "나 오늘 계속 ‘만약에’만 생각나.",
      "괜히 소리 들린 것 같고… 착각이겠지?",
      "다들 문 잠궜지…? (농담…맞지?)",
      "나 지금 폰 밝기 최대로 함. 왜냐면…",
      "이상한 생각 멈추고 싶은데 잘 안 돼.",
      "괜찮다… 괜찮다…(자기암시)",
      "나 오늘은 그냥 조용히 있을래…",
    ],
    apathetic: [
      "…ㅇㅋ.",
      "피곤하다.",
      "그냥 자자.",
      "난 오늘 대화 못함. 머리 멈춤.",
      "이모티콘도 귀찮다. 🫠",
      "내일의 내가 처리하겠지.",
      "뭐… 그렇게 됐지.",
      "난 중립. (그리고 침대)",
      "대충 이해했어. 대충.",
      "지금은 아무 생각 없음.",
      "단톡 알림 끌까 고민중.",
      "굿나잇. (끝)",
    ],
  },
  tone: {
    cute: ["오늘도 버텼다~! 🐣", "나 지금 이불이랑 결혼했어 💍", "다들 푹 쉬어…! 🫧", "굿나잇 🌙✨"],
    dry: ["오늘 종료.", "수면 권장.", "내일 얘기.", "정리하고 자.", "다들 과부하."],
  },
};
const ROOFTOP_SCENES = {
  couple: [
    {
      title: "옥상, 손이 자연스럽게 겹쳤다",
      lines: [
        "“너 오늘 표정… 아침부터 안 좋았어.”",
        "“괜찮아. 그냥… 너한테는 말해도 되잖아.”",
        "둘은 말 없이 난간에 기대었다. 바람이 대신 답해줬다."
      ],
      tags: ["rooftop","romance","success"],
      effect: { stressDelta: -4, mentalDelta: +2 },
      aff: { a2b: +3, b2a: +3 },
    },
    {
      title: "연인은, 가끔 사소한 말투에 다친다",
      lines: [
        "“아까 단톡에서… 왜 그렇게 말했어?”",
        "“…미안. 그때는 그냥 예민했어.”",
        "“미안하단 말, 오늘은 믿을게.”"
      ],
      tags: ["rooftop","romance","conflict"],
      effect: { stressDelta: +3, mentalDelta: -1 },
      aff: { a2b: -1, b2a: -1 },
    },
  ],

  crush: [
    {
      title: "고백은 못 했고, 대신 웃었다",
      lines: [
        "“너 있잖아… 요즘 좋아하는 사람 있지.”",
        "“뭐야. 갑자기?”",
        "“아니야. 그냥… 느낌이 그래.”"
      ],
      tags: ["rooftop","romance"],
      effect: { stressDelta: +2, mentalDelta: -1 },
      aff: { a2b: +3, b2a: +1 },
    },
    {
      title: "말이 목 끝까지 올라왔는데",
      lines: [
        "“나 사실… 너 좋아해.”",
        "상대는 눈을 크게 뜨고, 잠깐 숨을 멈췄다.",
        "그리고… “고마워.” 라는 말이 먼저 나왔다."
      ],
      tags: ["rooftop","romance","fail"],
      effect: { stressDelta: +6, mentalDelta: -3 },
      aff: { a2b: +2, b2a: 0 },
    },
  ],
  friend: [
    {
      title: "우정은 이상하게, 소문보다 빠르다",
      lines: [
        "“너 걔 좋아한다며.”",
        "“어? 어떻게 알았어?”",
        "“그냥? 네 얼굴이 다 말하던데.”"
      ],
      tags: ["rooftop","friend","chat"],
      effect: { stressDelta: -2, mentalDelta: +1 },
      aff: { a2b: +2, b2a: +2 },
    },
    {
      title: "옥상에서의 합의",
      lines: [
        "“야. 우리 오늘만은 편 들어주자.”",
        "“당연하지. 난 항상 네 편이야.”",
        "둘은 웃었고, 그게 다였다."
      ],
      tags: ["rooftop","friend","success"],
      effect: { stressDelta: -3, mentalDelta: +2 },
      aff: { a2b: +3, b2a: +3 },
    },
  ],

  jealousy: [
    {
      title: "치정극의 시작",
      lines: [
        "“솔직히, 아까 공부하는데 네가 너무 시끄러웠어.”",
        "“그건 네가 너무 예민한거 아니야?”",
        "어째선지 더는 보면 안될 것 같았다."
      ],
      tags: ["rooftop","romance","conflict"],
      effect: { stressDelta: +8, mentalDelta: -3 },
      aff: { a2b: -2, b2a: -1 },
    },
  ],
  chill: [],
};
ROOFTOP_SCENES.chill.push(
  {
    title: "옥상, 문제 하나만… 진짜 하나만",
    lines: [
      "“아 그 문제 어렵던데… 좀 도와주면 안 되냐? ㅋㅋ 되겠냐”",
      "“되긴 뭘 돼. 여기 펴봐, 어디 막혔는데.”",
      "바람이 페이지를 넘겼고, 둘은 동시에 웃었다."
    ],
    tags: ["rooftop","friend","study","chat","success"],
    effect: { stressDelta: -2, mentalDelta: +2 },
    aff: { a2b: +2, b2a: +2 },
  },
  {
    title: "옥상, 내일 땡땡이 칠까?",
    lines: [
      "“내일은 같이 땡땡이 칠까?”",
      "“그러면 안 되는 거 알잖아.”",
      "“알지. 그래서 물어본 거지. ‘같이’니까.”"
    ],
    tags: ["rooftop","friend","chat","rebell"],
    effect: { stressDelta: -2, mentalDelta: +1 },
    aff: { a2b: +2, b2a: +1 },
  },
  {
    title: "여름이란 뭘까",
    lines: [
      "“여름이란 뭘까.”",
      "“뭐긴 뭐야. 여름이지?”",
      "둘은 어이없게 웃고, 잠깐 현실도 가벼워졌다."
    ],
    tags: ["rooftop","friend","quiet","chat"],
    effect: { stressDelta: -3, mentalDelta: +2 },
    aff: { a2b: +1, b2a: +1 },
  },
  {
    title: "옥상, 바람이 대신 말해줬다",
    lines: [
      "말하려던 게 있었는데, 바람이 먼저 지나갔다.",
      "“지금 말 안 해도 돼. 나중에 해도 돼.”",
      "대답 대신 고개만 끄덕였는데도, 충분했다."
    ],
    tags: ["rooftop","friend","quiet","success"],
    effect: { stressDelta: -4, mentalDelta: +2 },
    aff: { a2b: +2, b2a: +2 },
  },
  {
    title: "옥상, 탄산 한 모금",
    lines: [
      "“이거 한 모금만. 탄산으로 기분 리셋.”",
      "“너 방금 ‘리셋’이라고 했냐?”",
      "“응. 오늘은 오류가 많아서.”"
    ],
    tags: ["rooftop","friend","snack","chat"],
    effect: { stressDelta: -3, mentalDelta: +1 },
    aff: { a2b: +2, b2a: +2 },
  },
  {
    title: "옥상, 모자 빌려줄게",
    lines: [
      "햇빛이 강해서, 누군가 모자를 툭 씌워줬다.",
      "“야. 얼굴 타면 너만 손해.”",
      "“왜 네가 걱정하는데.” “그냥. 귀찮게 굴지 마.”"
    ],
    tags: ["rooftop","friend","chat","success"],
    effect: { stressDelta: -2, mentalDelta: +2 },
    aff: { a2b: +2, b2a: +2 },
  },
  {
    title: "옥상, 1분만 멍때리자",
    lines: [
      "“1분만 멍때리자. 딱 60초.”",
      "“오케이. 타이머 켤까?”",
      "정말로 60초가 지나고, 둘은 동시에 ‘아…’ 했다."
    ],
    tags: ["rooftop","friend","quiet","chat"],
    effect: { stressDelta: -3, mentalDelta: +2 },
    aff: { a2b: +1, b2a: +1 },
  },
  {
    title: "옥상, 그 소문 있잖아",
    lines: [
      "“그 소문 있잖아… 뭐라더라.”",
      "“또 시작이네.”",
      "“근데 이상하게, 옥상에서 들으면 다 농담 같아.”"
    ],
    tags: ["rooftop","friend","chat","rumor"],
    effect: { stressDelta: -1, mentalDelta: +1 },
    aff: { a2b: +1, b2a: +2 },
  },
  {
    title: "옥상, 이름을 부르는 연습",
    lines: [
      "“야.” “왜.”",
      "“아니… 그냥 네 이름으로 부르면 좀 이상하나?”",
      "“…이상하긴 한데, 나쁘진 않다.”"
    ],
    tags: ["rooftop","friend","chat","quiet"],
    effect: { stressDelta: -2, mentalDelta: +2 },
    aff: { a2b: +2, b2a: +1 },
  },
  {
    title: "옥상, 오늘의 한 줄",
    lines: [
      "“오늘의 한 줄: ‘버티면 끝난다’ 줄여서 버끝.”",
      "“뭐라는거야”",
      "“그래도 재밌잖아. 내가 아니면 누가 널 웃겨주냐”"
    ],
    tags: ["rooftop","friend","chat","success"],
    effect: { stressDelta: -2, mentalDelta: +1 },
    aff: { a2b: +2, b2a: +2 },
  }
);
CHAT_POOL.examCheer = {
  sunny: [
    "헉 벌써 내일이야?? 그래도 화이팅!! ☀️",
    "다들 오늘만 버티자!! 우리 할 수 있어 💛",
  ],
  leader: [
    "다들 컨디션 관리 잘하고, 내일 끝나면 끝이다.",
    "지금은 잠이 제일 중요해! 다들 화이팅.",
  ],
  nerd: [
    "…마지막으로 공식 한 번만 보고 잘게.",
    "지금 자면 기억 고착에 도움 될 거야. 화이팅.",
  ],
  perfection: [
    "아직 체크 못 한 부분이 있어서 조금 더 볼게@@",
    "실수만 안 하면 돼. 화이팅…",
  ],
  kind: [
    "다들 너무 고생했어… 진짜로 🫶",
    "내일 끝나면 같이 쉬자! 화이팅!",
  ],
  shy: [
    "나도… 화이팅 할게…!",
    "내일 잘 보고 올게… 다들 화이팅이야…",
  ],
  logical: [
    "지금은 추가 공부보다 휴식이 기대값 높음.",
    "내일 최적 컨디션으로 봅시다.",
  ],
  funny: [
    "시험아 제발 착하게 나와라 🙏ㅋㅋ",
    "끝나면 햄버거 각임 ㅋㅋ 화이팅!",
  ],
  lazy: [
    "…하 진짜 내일이네.",
    "아무튼 화이팅…",
  ],
  romantic: [
    "이상하게 오늘 밤은 더 떨리네…",
    "내일 끝나면 하늘 좀 보자. 화이팅.",
  ],
  sensitive: [
    "벌써 심장 빨라짐… 나만 그래?",
    "실수 안 했으면 좋겠다… 화이팅…",
  ],
  social: [
    "다들 잘 보고 와!! 끝나고 단톡 폭주 예약 😆",
    "우리 여기까지 왔잖아. 화이팅!!",
  ],
  calm: [
    "지금은 내려놓고 자자.",
    "내일은 내일의 우리가 한다.",
  ],
};



/* ===============================
   2) State
================================ */
function createInitialState() {
  return {
    version: 1,
    createdAt: nowISO(),
    updatedAt: nowISO(),

    day: 1,
    time: "morning",
    phase: "study",
    totalDays: 25,

    weatherToday: "맑음",
    pairAff: {},


    students: [],
    relations: [],
    timeline: [],
    rooftopVisitCount: 0,

    pendingTeacherChoice: false,

    nightContext: {
      comfortTarget: null,
      autoCloseMs: 2000,
    },
    rooftopBusy: false,

    tensions: [],
    conflictCount: 0,
    counselSuccess: 0,

    ending: null,
  };
}

let gameData = createInitialState();

/* ===============================
   3) UI
================================ */

const uiLock = {
  busy: false,
  reason: "",
};

function lockUI(reason="") {
  uiLock.busy = true;
  uiLock.reason = reason;

  const btn = document.querySelector("#btn-next-day");
  if (btn) btn.disabled = true;
}
function unlockUI() {
  uiLock.busy = false;
  uiLock.reason = "";

  const btn = document.querySelector("#btn-next-day");
  if (btn) btn.disabled = false;
}


const ui = {
  tab(name, btnEl) {
   
    $$(".tab-btn").forEach((b) => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");


    $$(".tab-content").forEach((c) => c.classList.remove("active"));
    const target = $("#tab-" + name);
    if (target) target.classList.add("active");

    if (name === "relations") {
      setTimeout(() => ui.renderRelationsGraphChord(), 50); 
    }
  },
    renderRelationsList() {
    const box = document.querySelector("#rel-list-box");
    if (!box) return;

    const rels = Array.isArray(gameData.relations) ? gameData.relations : [];
    if (!rels.length) {
      box.innerHTML = `<div style="padding:10px; color:#868e96;">아직 관계가 없습니다.</div>`;
      return;
    }

    const idToName = (id) => (gameData.students.find(s => String(s.id) === String(id))?.name || "?");

    box.innerHTML = rels.map((r, i) => {
      const a = idToName(r.fromId);
      const b = idToName(r.toId);
      return `
        <div style="
          display:flex; justify-content:space-between; align-items:center;
          padding:8px 10px; border-bottom:1px solid rgba(0,0,0,0.06);
          font-size:14px;
        ">
          <div><b>${a}</b> → <b>${b}</b> <span style="color:#4dabf7; font-weight:800;">(${r.type})</span></div>
          <button data-idx="${i}" style="
            border:1px solid rgba(0,0,0,0.12); background:#f1f3f5;
            padding:6px 10px; border-radius:10px; cursor:pointer;
          ">삭제</button>
        </div>
      `;
    }).join("");

    box.querySelectorAll("button[data-idx]").forEach(btn => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.idx);
    if (!Number.isFinite(idx)) return;

    const r = gameData.relations[idx];
    if (!r) return;

    const aId = r.fromId;
    const bId = r.toId;
    const type = r.type;

    gameData.relations.splice(idx, 1);

    if (type !== "짝사랑") {
      gameData.relations = (gameData.relations || []).filter(x =>
        !(
          String(x.fromId) === String(bId) &&
          String(x.toId) === String(aId) &&
          x.type === type
        )
      );
    }

   
    const drop =
      type === "연인" ? randi(18, 28) :
      type === "썸"   ? randi(8, 14)  :
      type === "절친" ? randi(6, 10)  :
      type === "라이벌" ? randi(3, 8) : randi(4, 10);

    game.addPairAff(aId, bId, -drop);
    game.addPairAff(bId, aId, -drop);

    ui.persist();
    ui.renderAll();

        const relTabOn = document.querySelector("#tab-relations")?.classList.contains("active");
        if (relTabOn) setTimeout(() => ui.renderRelationsGraphChord(), 0);
    });
    });

  },
  setNextEnabled(on) {
  const btn = document.querySelector("#btn-next-day"); 
  if (!btn) return;
  btn.disabled = !on;
  btn.style.opacity = on ? "1" : "0.45";
  btn.style.cursor = on ? "pointer" : "not-allowed";
},


  boot() {
    ui.injectTimeStyles();
    ui.renderPersChips();
    ui.injectStudentIOButtons();
    ui.injectAffModal();
    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
        const name = btn.dataset.tab; 
        if (!name) return;
        ui.tab(name, btn);
        });
    });


    const back = $(".back-arrow");
    if (back) back.addEventListener("click", () => ui.closePhoneAndSleep(false));

    const openAdd = $(".btn-open-add");
    if (openAdd) openAdd.addEventListener("click", () => ui.toggleAddModal(true));
  },

  persist() {
    gameData.updatedAt = nowISO();
    storage.save(gameData);
  },

  logDayHeader() {
    const already = gameData.timeline.some((e) => e.tags?.includes("dayHeader") && e.day === gameData.day);
    if (already) return;

    ui.pushLog(`Day ${gameData.day}`, { sys: true, tags: ["dayHeader"] });
    ui.pushLog("", { sys: true, tags: ["divider"] });
    ui.renderTimeline();
  },

  pushLog(text, opts = {}) {
    const entry = {
      id: Date.now() + "_" + Math.floor(Math.random() * 1000),
      at: nowISO(),
      day: gameData.day,
      time: gameData.time,
      phase: gameData.phase,
      text: String(text ?? ""),
      sys: !!opts.sys,
      tags: Array.isArray(opts.tags) ? opts.tags : [],
    };

    const MAX = 250;
    if (gameData.timeline.length > MAX) {
    gameData.timeline.splice(0, gameData.timeline.length - MAX);
    }

    gameData.timeline.push(entry);
    ui.persist();
  },
renderRelationsGraphChord() {
    const host = $("#rel-graph");
    if (!host) return;

    if (typeof vis === "undefined") {
      host.innerHTML = `<div style="padding:20px; text-align:center; color:#adb5bd;">로딩 중...</div>`;
      return;
    }

    const students = gameData.students || [];
    host.innerHTML = "";

    if (!students.length) {
      host.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%; color:#adb5bd; font-size:0.9rem;">
        <span style="background:#f1f3f5; padding:10px 20px; border-radius:20px;">
          학생을 추가하면 관계도가 나타납니다
        </span>
      </div>`;
      return;
    }

    const W = host.clientWidth || 700;
    const H = host.clientHeight || 520;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) * 0.35;

    const nodes = students.map((s, i) => {
      const ang = (Math.PI * 2 * i) / students.length - Math.PI / 2;
      const x = cx + R * Math.cos(ang);
      const y = cy + R * Math.sin(ang);

      const savedPos = gameData.relNodePos?.[s.name];
      const nx = savedPos?.x ?? x;
      const ny = savedPos?.y ?? y;

      return {
        id: s.name,
        label: s.name,
        x: nx,
        y: ny,
        fixed: savedPos ? { x: true, y: true } : true, 

        shape: "box",
        shapeProperties: { borderRadius: 20 },

        color: {
          background: "#ffffff",
          border: "#4dabf7",
          highlight: { background: "#e7f5ff", border: "#1864ab" }
        },

        font: {
          face: "Gowun Dodum",
          size: 16,
          color: "#343a40",
          bold: true
        },

        borderWidth: 2,
        margin: 10,
        shadow: { enabled: true, color: "rgba(0,0,0,0.1)", size: 10, x: 3, y: 3 }
      };
    });

    const rels = (gameData.relations || []).filter(r => r && r.type !== "친구");
    const edges = [];

    const styleByType = (type) => {
      if (type === "짝사랑") return { color: "#ff8787", width: 2, dashes: [5, 5], arrow: "to" };
      if (type === "라이벌") return { color: "#b197fc", width: 2, dashes: false, arrow: "" };
      if (type === "연인")   return { color: "#ff6b6b", width: 3, dashes: false, arrow: "" };
      if (type === "썸")     return { color: "#ffd43b", width: 2, dashes: [3, 3], arrow: "" };
      if (type === "절친")   return { color: "#51cf66", width: 3, dashes: false, arrow: "" };
      return { color: "#dee2e6", width: 1, dashes: true, arrow: "" };
    };

    rels.forEach((r, idx) => {
      const A = gameData.students.find(s => String(s.id) === String(r.fromId));
      const B = gameData.students.find(s => String(s.id) === String(r.toId));
      if (!A || !B) return;

      const st = styleByType(r.type);
      const curve = (idx % 2 === 0) ? 0.25 : -0.25;

      edges.push({
        from: A.name,
        to: B.name,
        color: { color: st.color, opacity: 0.9, highlight: st.color },
        width: st.width,
        dashes: st.dashes,
        arrows: st.arrow ? { to: { enabled: true, scaleFactor: 0.8 } } : undefined,
        smooth: { enabled: true, type: "curvedCW", roundness: curve },
        label: r.type,
        font: { align: "middle", size: 11, color: st.color, face: "Gowun Dodum", background: "white", strokeWidth: 0 }
      });
    });

    const data = { nodes: new vis.DataSet(nodes), edges: new vis.DataSet(edges) };
    
    const options = {
      physics: false,
      interaction: { 
        hover: true, 
        dragNodes: true, 
        zoomView: true, 
        dragView: true, 
        navigationButtons: false, 
        keyboard: true 
      },
      edges: { smooth: { enabled: true } }
    };

    const network = new vis.Network(host, data, options);

    network.on("dragEnd", (params) => {
      if (!params?.nodes?.length) return;
      const pos = network.getPositions(params.nodes);

      gameData.relNodePos = gameData.relNodePos || {};
      params.nodes.forEach(nid => {
        gameData.relNodePos[nid] = pos[nid];
      });
      ui.persist();
    });

    setTimeout(() => network.fit({ animation: false }), 0);
  },

  injectAffModal() {
    if (document.querySelector("#aff-modal")) return;

    const wrap = document.createElement("div");
    wrap.id = "aff-modal";
    wrap.className = "hidden";
    wrap.style.position = "fixed";
    wrap.style.inset = "0";
    wrap.style.background = "rgba(0,0,0,0.6)";
    wrap.style.zIndex = "9999";
    wrap.style.display = "flex";
    wrap.style.alignItems = "center";
    wrap.style.justifyContent = "center";
    wrap.style.padding = "18px";

    wrap.innerHTML = `
      <div id="aff-modal-card" style="
        width:min(760px, 96vw);
        max-height: 84vh;
        overflow:auto;
        background:#fff;
        border-radius:16px;
        padding:14px 14px 10px;
        box-shadow: 0 12px 50px rgba(0,0,0,0.25);
      ">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px;">
          <div style="font-weight:900; font-size:16px;" id="aff-modal-title">호감도</div>
          <button id="aff-modal-close" style="
            border:1px solid rgba(0,0,0,0.15);
            background:#f1f3f5;
            padding:8px 10px;
            border-radius:12px;
            cursor:pointer;
          ">닫기</button>
        </div>
        <div id="aff-modal-body"></div>
        <div style="margin-top:10px; font-size:12px; color:#666;">
          ※ 값은 A → B 단방향 호감도(0~100)입니다.
        </div>
      </div>
    `;

    wrap.addEventListener("click", (e) => {
      if (e.target.id === "aff-modal") ui.closeAffModal();
    });

    document.body.appendChild(wrap);

    const btn = document.querySelector("#aff-modal-close");
    if (btn) btn.addEventListener("click", () => ui.closeAffModal());
  },

  openAffModal(studentId, opts = {}) {
    const readOnly = !!opts.readOnly;
    
    const modal = document.querySelector("#aff-modal");
    const body = document.querySelector("#aff-modal-body");
    const title = document.querySelector("#aff-modal-title");
    if (!modal || !body || !title) return;

    const me = gameData.students.find(s => String(s.id) === String(studentId));
    if (!me) return;

    game.ensurePairAffForAll();

    title.innerText = `호감도 보기 · ${me.name}`;

    const others = gameData.students.filter(s => s.id !== me.id);
    if (!others.length) {
      body.innerHTML = `<div style="color:#666; padding:8px;">다른 학생이 없습니다.</div>`;
      modal.classList.remove("hidden");
      return;
    }


    const rows = others
      .map(o => ({ o, v: game.getPairAff(me.id, o.id) }))
      .sort((a,b) => b.v - a.v);

    body.innerHTML = rows.map(({o, v}) => {
      const pct = clamp(v, 0, 100);
      return `
        <div style="display:flex; align-items:center; gap:10px; padding:8px; border-bottom:1px solid rgba(0,0,0,0.06);">
          <div style="width:92px; font-weight:800;">${o.name}</div>
          <div style="flex:1; height:10px; background:#e9ecef; border-radius:999px; overflow:hidden;">
            <div style="height:100%; width:${pct}%; background:#4dabf7;"></div>
          </div>
          <div style="width:44px; text-align:right; font-weight:800;">${Math.round(pct)}</div>
          
          </div>
      `;
    }).join("");

    if (!readOnly) {
    body.querySelectorAll(".aff-up").forEach(btn => {
        btn.addEventListener("click", () => {
        const a = btn.dataset.a, b = btn.dataset.b;
        game.addPairAff(a, b, +5);
        ui.persist();
        ui.openAffModal(me.id);
        });
    });

    body.querySelectorAll(".aff-down").forEach(btn => {
        btn.addEventListener("click", () => {
        const a = btn.dataset.a, b = btn.dataset.b;
        game.addPairAff(a, b, -5);
        ui.persist();
        ui.openAffModal(me.id);
        });
    });
    }


    modal.classList.remove("hidden");
  },

  closeAffModal() {
    const modal = document.querySelector("#aff-modal");
    if (modal) modal.classList.add("hidden");
  },



  renderTimeline() {
    const box = $("#console-box");
    if (!box) return;

    box.innerHTML = "";

    gameData.timeline.forEach((e) => {
      const tags = Array.isArray(e.tags) ? e.tags : [];

      if (tags.includes("divider")) {
        const hr = document.createElement("div");
        hr.className = "log-divider";
        box.appendChild(hr);
        return;
      }

      if (tags.includes("time")) {
        const pd = document.createElement("div");
        pd.className = "phase-divider";
        pd.innerText = `=== ${phaseTitle(e.time)} ===`;
        box.appendChild(pd);
        return;
      }

      if (tags.includes("dayHeader")) {
        const pill = document.createElement("div");
        pill.className = "day-pill";
        pill.innerHTML = `<div class="day-dot">DAY-${e.day}</div><div class="day-title">여름특강 ${e.day}일차</div>`;
        box.appendChild(pill);
        return;
      }

      const div = document.createElement("div");
      div.className = e.sys ? "sys-msg" : "log-line";

      if (tags.includes("romance")) div.classList.add("bm", "bm-romance");
      if (tags.includes("conflict")) div.classList.add("bm", "bm-conflict");
      if (tags.includes("counsel")) div.classList.add("bm", "bm-counsel");
      if (tags.includes("friend")) div.classList.add("bm", "bm-friend");
      if (tags.includes("daily"))  div.classList.add("bm", "bm-daily");
        if (tags.includes("chat"))    div.classList.add("bm", "bm-chat");
        if (tags.includes("rooftop")) div.classList.add("bm", "bm-rooftop");
        if (tags.includes("night"))   div.classList.add("bm", "bm-night");
        if (tags.includes("quiet"))   div.classList.add("bm", "bm-quiet");
        if (tags.includes("walk"))    div.classList.add("bm", "bm-walk");
        if (tags.includes("store"))   div.classList.add("bm", "bm-store");
              if (tags.includes("store"))   div.classList.add("bm", "bm-store");

      if (tags.includes("tmi"))     div.classList.add("bm", "bm-tmi");
      if (tags.includes("snack"))   div.classList.add("bm", "bm-snack");
      if (tags.includes("photo"))   div.classList.add("bm", "bm-photo");
      if (tags.includes("rumor"))   div.classList.add("bm", "bm-rumor");
      if (tags.includes("hallway")) div.classList.add("bm", "bm-hallway");
      if (tags.includes("success")) div.classList.add("bm", "bm-romance-strong");
      if (tags.includes("fail"))    div.classList.add("bm", "bm-dim");



      div.innerText = stripEmoji(e.text);
      box.appendChild(div);
    });

    box.scrollTop = box.scrollHeight;
  },

  log(text, sys = false, tags = []) {
    ui.pushLog(text, { sys, tags });
    ui.renderTimeline();
  },

  setDayCounter() {
    const dc = $("#day-cnt");
    if (dc) dc.innerText = String(gameData.day);
  },

  setWeatherBadge() {
    const wb = document.querySelector(".weather-badge");
    if (!wb) return;
    const w = gameData.weatherToday || "맑음";
    const emoji = w === "맑음" ? "☀️" : w === "흐림" ? "☁️" : w === "비" ? "🌧️" : "⛈️";
    wb.innerText = `${emoji} ${w}`;
  },

  timeBadge() {
    const el = $("#time-badge");
    if (el) el.innerText = `${PHASE_LABEL[gameData.time] || gameData.time}`;
  },

    injectTimeStyles() {
    if (document.querySelector("#day-ui-style")) return;

    const style = document.createElement("style");
    style.id = "day-ui-style";
    style.innerHTML = `
    .log-line.bm, .sys-msg.bm{
        position:relative;
        padding:8px 10px 8px 12px;
        border-left:4px solid rgba(0,0,0,0.12);
        border-radius:10px;
        margin:6px 0;
        background: rgba(255,255,255,0.65);
        box-shadow: 0 1px 0 rgba(0,0,0,0.04);
    }

    /* 톤 통일(파스텔) */
    .log-line.bm-romance, .sys-msg.bm-romance { border-left:4px solid #ff8fab !important; }
    .log-line.bm-romance-strong, .sys-msg.bm-romance-strong { border-left:4px solid #ff4d6d !important; background: rgba(255,240,244,0.9); }

    .log-line.bm-counsel, .sys-msg.bm-counsel { border-left:4px solid #7bdff2 !important; }
    .log-line.bm-conflict,.sys-msg.bm-conflict{ border-left:4px solid #b8b8ff !important; }

    .log-line.bm-friend,  .sys-msg.bm-friend  { border-left:4px solid #ffd6a5 !important; }
    .log-line.bm-chat,    .sys-msg.bm-chat    { border-left:4px solid #a0c4ff !important; }
    .log-line.bm-rooftop, .sys-msg.bm-rooftop { border-left:4px solid #caffbf !important; }
    .log-line.bm-night,   .sys-msg.bm-night   { border-left:4px solid #bde0fe !important; }

    .log-line.bm-quiet,   .sys-msg.bm-quiet   { border-left:4px solid #dee2e6 !important; opacity:0.95; }
    .log-line.bm-dim,     .sys-msg.bm-dim     { opacity:0.75; }

    .log-divider { height:1px; background: rgba(0,0,0,0.08); margin:12px 0; }
    `;

    document.head.appendChild(style);
  },


  persLabel(key) {
    const p = PERSONALITIES.find((x) => x.key === key);
    return p ? p.label : key || "미정";
  },

  showEndingOverlay(title, lines) {
    const old = document.querySelector("#ending-overlay");
    if (old) old.remove();

    const ov = document.createElement("div");
    ov.id = "ending-overlay";
    ov.style.position = "fixed";
    ov.style.inset = "0";
    ov.style.background = "rgba(0,0,0,0.92)";
    ov.style.display = "flex";
    ov.style.flexDirection = "column";
    ov.style.alignItems = "center";
    ov.style.justifyContent = "center";
    ov.style.padding = "28px";
    ov.style.zIndex = "9999";
    ov.style.opacity = "0";
    ov.style.transition = "opacity 900ms ease";

    const h = document.createElement("div");
    h.style.fontSize = "1.6rem";
    h.style.fontWeight = "700";
    h.style.marginBottom = "14px";
    h.style.color = "#fff";
    h.innerText = title;

    const p = document.createElement("div");
    p.style.maxWidth = "720px";
    p.style.lineHeight = "1.75";
    p.style.fontSize = "1.0rem";
    p.style.color = "rgba(255,255,255,0.88)";
    p.style.whiteSpace = "pre-line";
    p.innerText = (lines || []).join("\n");

    const btn = document.createElement("button");
    btn.innerText = "첫 특강날로 돌아가기";
    btn.style.marginTop = "22px";
    btn.style.padding = "12px 16px";
    btn.style.borderRadius = "12px";
    btn.style.border = "1px solid rgba(255,255,255,0.25)";
    btn.style.background = "rgba(255,255,255,0.08)";
    btn.style.color = "#fff";
    btn.style.cursor = "pointer";

    btn.onclick = () => {
      ui.log("↩️ 첫 특강날로 돌아갑니다…", true, ["system"]);
      game.restartToFirstDay();
      ov.remove();
    };

    ov.appendChild(h);
    ov.appendChild(p);
    ov.appendChild(btn);

    document.body.appendChild(ov);
    requestAnimationFrame(() => {
      ov.style.opacity = "1";
    });
  },

  renderStudents() {
  const box = $("#st-list-box");
  if (!box) return;

  if (gameData.students.length === 0) {
    box.innerHTML = `<p class="guide-text">우측 상단 '+ 학생 추가' 버튼을 눌러주세요.</p>`;
    return;
  }

  box.innerHTML = "";

  gameData.students.forEach((st) => {
    const studyPct = (st.current.study / LIMITS.study) * 100;
    const stressPct = (st.current.stress / LIMITS.stress) * 100;

    const div = document.createElement("div");
    div.className = "st-card";

    div.innerHTML = `
        <div class="st-info" style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; flex-direction:column; gap:2px;">
            <div style="font-size:1.05rem; font-weight:900; color:#343a40;">
                ${st.name || "이름없음"}
                <span style="font-size:0.85rem; font-weight:700; color:#868e96;">
                · ${st.grade}학년 · ${ui.persLabel(st.persKey)}
                </span>
            </div>

            <small style="color:#adb5bd;">
                멘탈 ${Math.floor(st.current.mental)} / 호감(전체) ${Math.floor(st.current.affection)}
            </small>
            </div>

            <!-- ✅ 파란 동그라미 하트 버튼 -->
            <button class="aff-btn" data-sid="${st.id}" title="개인 호감도 보기" aria-label="개인 호감도 보기">♥️</button>
        </div>

        <div class="bar-group">
            <div class="bar-row">
            <span class="bar-label">학업</span>
            <div class="bar-bg"><div class="bar-fill fill-study" style="width:${studyPct}%"></div></div>
            <span class="bar-val">${Math.floor(st.current.study)}</span>
            </div>

            <div class="bar-row">
            <span class="bar-label">스트레스</span>
            <div class="bar-bg"><div class="bar-fill fill-stress" style="width:${stressPct}%"></div></div>
            <span class="bar-val">${Math.floor(st.current.stress)}</span>
            </div>
        </div>
        `;


        
    const btn = div.querySelector(".aff-btn");
    if (btn) {
    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        ui.openAffModal(st.id, { readOnly: true });
    });
    }

    box.appendChild(div);
  });


  
},


  renderMap() {
    const hasFloors = document.querySelector(".floor-row[data-f] .floor-area");
    if (!hasFloors) return;

    $$(".floor-area").forEach((el) => (el.innerHTML = ""));

    const locToFloor = {
      classroom1: 2,
      classroom2: 3,
      classroom3: 4,
      cafeteria: 1,
      infirmary: 1,
      yard: 0,
      rooftop: 5,
    };

    gameData.students.forEach((st) => {
      const floor = locToFloor[st.location] ?? 2;
      const floorEl = document.querySelector(`.floor-row[data-f="${floor}"] .floor-area`);
      if (!floorEl) return;

      const dot = document.createElement("div");
      dot.className = "avatar";
      dot.innerText = st.name || "?";
      floorEl.appendChild(dot);
    });
  },

  updateRelSelects() {
    const s1 = $("#rel-p1");
    const s2 = $("#rel-p2");
    if (!s1 || !s2) return;

    s1.innerHTML = "";
    s2.innerHTML = "";

    gameData.students.forEach((st) => {
      s1.innerHTML += `<option value="${st.id}">${st.name}</option>`;
      s2.innerHTML += `<option value="${st.id}">${st.name}</option>`;
    });
  },

  toggleAddModal(show) {
    const modal = $("#modal-add-student");
    if (!modal) return;
    modal.classList.toggle("hidden", !show);

    if (show) {
      const any = document.querySelector('input[name="persPick"]');
      if (any && !document.querySelector('input[name="persPick"]:checked')) any.checked = true;
    }
  },

  updateVal(el) {
    if (!el || !el.nextElementSibling) return;
    el.nextElementSibling.innerText = el.value;
  },

  renderPersChips() {
    const wrap = $("#pers-group");
    if (!wrap) return;
    wrap.innerHTML = "";

    PERSONALITIES.forEach((p, idx) => {
      const id = `pers_${p.key}`;
      const label = document.createElement("label");
      label.innerHTML = `
        <input type="radio" name="persPick" id="${id}" value="${p.key}" ${idx === 0 ? "checked" : ""}>
        <span>${p.label}</span>
      `;
      wrap.appendChild(label);
    });
  },

 async logSeq(lines, { delay = 650, sys = false, tags = [], slow = false } = {}) {

  const d = slow ? Math.max(delay, 1050) : delay;

  for (const line of lines) {
    ui.log(line, sys, tags);
    await sleep(d);

    if (slow) await sleep(220);
  }
},


  showChoicePanel({ title, desc, options }) {
    const box = $("#console-box");
    if (!box) return;

    const old = $("#console-choice-panel");
    if (old) old.remove();

    const container = document.createElement("div");
    container.id = "console-choice-panel";
    container.style.background = "#f8f9fa";
    container.style.border = "1px solid #e9ecef";
    container.style.borderRadius = "12px";
    container.style.padding = "15px";
    container.style.marginTop = "10px";
    container.style.marginBottom = "10px";
    container.style.animation = "fadeSlideUp 0.3s ease-out";

    if (title) {
      const head = document.createElement("div");
      head.innerText = title;
      head.style.fontWeight = "bold";
      head.style.color = "#343a40";
      head.style.marginBottom = "4px";
      container.appendChild(head);
    }
    if (desc) {
      const body = document.createElement("div");
      body.innerText = desc;
      body.style.fontSize = "0.9rem";
      body.style.color = "#868e96";
      body.style.marginBottom = "12px";
      container.appendChild(body);
    }

    const btnGrid = document.createElement("div");
    btnGrid.className = "inline-choice-panel";
    btnGrid.style.marginTop = "0";
    btnGrid.style.marginBottom = "0";

    options.forEach((opt) => {
      const b = document.createElement("button");
      b.className = "inline-choice-btn"; 
      
      b.innerHTML = `<span>${opt.label}</span>`;
      
      b.onclick = opt.onClick;
      btnGrid.appendChild(b);
    });

    container.appendChild(btnGrid);
    box.appendChild(container);
    
    box.scrollTop = box.scrollHeight;
  },

  removeChoicePanel() {
    const p = $("#console-choice-panel");
    if (p) p.remove();
  },

  showTeacherChoicePanel() {
    const box = $("#console-box");
    if (!box) return;

    const old = $("#active-choice-panel");
    if (old) old.remove();

    const panel = document.createElement("div");
    panel.className = "inline-choice-panel";
    panel.id = "active-choice-panel";

    const options = [
      { n: 1, label: "추가학습" },
      { n: 2, label: "개별면담" },
      { n: 3, label: "간식타임" },
      { n: 4, label: "자유놀이" },
    ];

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "inline-choice-btn";
      btn.innerHTML = `<span>${opt.label}</span>`;
      btn.onclick = () => game.applyTeacherChoice(opt.n);
      panel.appendChild(btn);
    });

    box.appendChild(panel);
    box.scrollTop = box.scrollHeight;
  },

  removeTeacherChoicePanel() {
    const panel = $("#active-choice-panel");
    if (panel) panel.remove();
  },

  injectStudentIOButtons() {
    const header = document.querySelector("#tab-students .list-header");
    if (!header) return;
    if (header.querySelector(".btn-io-wrap")) return;

    const wrap = document.createElement("div");
    wrap.className = "btn-io-wrap";
    wrap.style.display = "flex";
    wrap.style.gap = "8px";
    wrap.style.alignItems = "center";

    const btnImport = document.createElement("button");
    btnImport.className = "btn-open-add";
    btnImport.style.background = "#1864ab";
    btnImport.innerText = "불러오기";
    btnImport.onclick = () => game.importRoster();

    const btnExport = document.createElement("button");
    btnExport.className = "btn-open-add";
    btnExport.style.background = "#495057";
    btnExport.innerText = "내보내기";
    btnExport.onclick = () => game.exportRoster();

    const btnReset = document.createElement("button");
    btnReset.className = "btn-open-add";
    btnReset.style.background = "#c92a2a";
    btnReset.innerText = "초기화";
    btnReset.onclick = () => {
      if (!confirm("정말 초기화할까요? (저장 데이터 포함)")) return;
      storage.clear();
      gameData = createInitialState();
      ui.log("🧼 초기화 완료. 학생 명단을 다시 입력해주세요.", true, ["system"]);
      ui.renderAll();
      ui.persist();
    };

    wrap.appendChild(btnImport);
    wrap.appendChild(btnExport);
    wrap.appendChild(btnReset);

    const addBtn = header.querySelector(".btn-open-add");
    if (addBtn) addBtn.insertAdjacentElement("beforebegin", wrap);
    else header.appendChild(wrap);
  },

  openPhone() {
    const pm = $("#phone-modal");
    const chat = $("#chat-content");
    const input = $("#teacher-input");
    if (!pm || !chat || !input) return;

    pm.classList.remove("hidden");
    chat.innerHTML = "";
    input.value = "";
    
    game.sendExamCheerAtDay24();
    const nightStudents = shuffle(gameData.students.slice()).slice(0, 15);
    if (nightStudents.length === 0) return;

    const speakers = shuffle(nightStudents.slice());
    const minPerPerson = 1;
    const extraLines = Math.min(Math.floor(nightStudents.length * 0.35), 5);

    const queue = [];
    speakers.forEach((st) => {
      for (let i = 0; i < minPerPerson; i++) queue.push(st);
    });
    shuffle(speakers).slice(0, extraLines).forEach((st) => queue.push(st));

    const baseDelay = 320;
    const stepBase = 260;

    queue.forEach((st, idx) => {
      const t = baseDelay + idx * stepBase + (idx % 4) * 70;
      setTimeout(() => {
        try {
          const line = game.pickNightText(st);
          ui.addBubble(st.name || "누군가", line, "left");
        } catch (e) {
          console.error("openPhone line error:", e);
        }
      }, t);
    });

    const endTime = baseDelay + (queue.length - 1) * stepBase + ((queue.length - 1) % 4) * 70;

    if (gameData.nightContext?.comfortTarget) {
      const target = gameData.nightContext.comfortTarget;

      const helper =
        nightStudents.find(
          (s) => ["kind", "calm", "shy"].includes(game.getPers(s).key) && s.name !== target.name
        ) || game.findComforter?.(target.name) || null;

      setTimeout(() => {
        try {
          const name = helper?.name || "누군가";
          const day = gameData.day ?? 1;

          const usedSet = game.nightUtil.loadNightUsedSet(day);
          const line = game.nightUtil.pickSeededNoRepeat(
            CHAT_POOL.comfort,
            `day:${day}|finalComfort:${name}|to:${target.name}`,
            usedSet
          );
          game.nightUtil.saveNightUsedSet(day, usedSet);

          ui.addBubble(name, line, "left");
        } catch (e) {
          console.error("openPhone final comfort error:", e);
        }
      }, endTime + 260);
    }
  },

  addBubble(name, text, type, isSystem = false) {
    const box = $("#chat-content");
    if (!box) return;

    const div = document.createElement("div");
    div.className = `msg-bubble msg-${type}`;

    if (type === "left") {
      div.innerHTML = isSystem ? `<div class="name">시스템</div>${text}` : `<div class="name">${name}</div>${text}`;
    } else {
      div.innerHTML = text;
    }

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  },

  addReadReceipt(readCount) {
    const box = $("#chat-content");
    if (!box) return;

    const rr = document.createElement("div");
    rr.style.alignSelf = "flex-end";
    rr.style.fontSize = "0.75rem";
    rr.style.color = "#6c757d";
    rr.style.marginTop = "-8px";
    rr.style.marginRight = "6px";
    rr.innerText = `읽음 ${readCount}`;
    box.appendChild(rr);
    box.scrollTop = box.scrollHeight;
  },

  sendMsg() {
    const input = $("#teacher-input");
    if (!input) return;
    const msg = input.value.trim();
    if (!msg) return;

    ui.addBubble("선생님", msg, "right");
    input.value = "";

    const readers = randi(Math.max(1, Math.floor(gameData.students.length * 0.4)), gameData.students.length);
    setTimeout(() => ui.addReadReceipt(readers), 250);

    ui.pushLog(`🌙 [단톡] 선생님: "${msg}" (읽음 ${readers})`, { sys: true, tags: ["night", "chat"] });
    ui.persist();

    setTimeout(() => ui.closePhoneAndSleep(true), gameData.nightContext.autoCloseMs);
  },

  closePhoneAndSleep(advanceDay = true) {
  const pm = $("#phone-modal");
  if (!pm || pm.classList.contains("hidden")) return;

  pm.classList.add("hidden");

  if (advanceDay && gameData.phase === "study") {
    gameData.day += 1;
    gameData.time = "morning";
    gameData.pendingTeacherChoice = false;
    gameData.nightContext.comfortTarget = null;

    ui.setDayCounter();
    ui.timeBadge();

    if (gameData.day === 25 && gameData.time === "morning") {
      game.runMorning();
      const nextBtn = document.querySelector("#btn-next-day");
      if (nextBtn) nextBtn.disabled = true;
      gameData.phase = "end";
      ui.persist();
      return game.runExamAndEnding();
    }

    ui.persist();
    ui.renderTimeline();
    ui.renderStudents();
    ui.renderMap();
    return;
  }
  ui.persist();
  ui.renderAll();
},


  renderAll() {
    game.recalcOverallAffection();
    ui.setDayCounter();
    ui.setWeatherBadge();
    ui.timeBadge();
    ui.renderTimeline();
    ui.renderStudents();
    ui.updateRelSelects();
    ui.renderRelationsList();
    ui.renderMap();
    ui.setNextEnabled(gameData.phase !== "end");


  },
};

/* ===============================
   4) Game
================================ */
const game = {
  sanitizeStudentStats(st) {
    if (!st?.current) return;

    st.current.study = clamp(st.current.study, 0, LIMITS.study);
    st.current.stress = clamp(st.current.stress, 0, LIMITS.stress); 
    st.current.mental = clamp(st.current.mental, 0, LIMITS.mental);
    st.current.affection = clamp(st.current.affection, 0, LIMITS.affection);
  },
normalizeRooftopTags(kind, sceneTags = []) {
  const tags = Array.isArray(sceneTags) ? sceneTags.slice() : [];

  if (!tags.includes("rooftop")) tags.push("rooftop");

  if (kind === "crush") {
    if (!tags.includes("romance")) tags.push("romance");
    return tags;
  }

  if (!tags.includes("friend")) tags.push("friend");

  if (kind === "jealousy" && !tags.includes("conflict")) {
    tags.push("conflict");
  }

  return tags;
},


    getRelType(aId, bId) {
    const rels = gameData.relations || [];
    const r = rels.find(x => String(x.fromId) === String(aId) && String(x.toId) === String(bId));
    return r?.type || null;
    },
    pickRooftopScene(ASt, BSt) {
  const A = ASt?.name || "누군가";
  const B = BSt?.name || "누군가";

  if (game.isCouple(ASt.id, BSt.id)) {
    return { kind: "couple", scene: pick(ROOFTOP_SCENES.couple), A, B };
  }

  const meanAff = (game.getPairAff(ASt.id, BSt.id) + game.getPairAff(BSt.id, ASt.id)) / 2;

  const aPartner = game.getPartnerId(ASt.id);
  const bPartner = game.getPartnerId(BSt.id);
  const crushBlock = game.isConfessionBlockedByCrush(ASt.id, BSt.id);

  const jealousyCondition =
    (aPartner && String(aPartner) !== String(BSt.id)) ||
    (bPartner && String(bPartner) !== String(ASt.id)) ||
    crushBlock.blocked;

  if (jealousyCondition && Math.random() < 0.12) {
    return { kind: "jealousy", scene: pick(ROOFTOP_SCENES.jealousy), A, B, crushBlock, aPartner, bPartner };
  }

  const crushChance = clamp(0.10 + (meanAff - 50) * 0.008, 0.10, 0.35);
  const roll = Math.random();

  if (meanAff >= 60 && roll < crushChance) {
    return { kind: "crush", scene: pick(ROOFTOP_SCENES.crush), A, B };
  }

  if (Math.random() < 0.70 && ROOFTOP_SCENES.chill?.length) {
    return { kind: "friend", scene: pick(ROOFTOP_SCENES.chill), A, B, subkind: "chill" };
  }

  return { kind: "friend", scene: pick(ROOFTOP_SCENES.friend), A, B };
},
    sendExamCheerAtDay24() {
  if (gameData.day !== 24) return;

  if (gameData.examCheerSentDay === 24) return;
  gameData.examCheerSentDay = 24;
  ui.persist();

  const delayBase = 400;
  const students = shuffle(gameData.students.slice());

  students.forEach((st, idx) => {
    const pers = game.getPers(st).key;
    const pool = CHAT_POOL.examCheer[pers] || CHAT_POOL.examCheer.calm;
    const line = pick(pool);

    setTimeout(() => {
      ui.addBubble(st.name, line, "left");
    }, delayBase + idx * 280);
  });
},
ROMANCE: {
  COUPLE_MIN_MEAN_AFF: 70,
  SOME_MIN_MEAN_AFF: 55,
  REBOUND_COOLDOWN_DAYS: 2,
},


hasActiveCrush(id) {
  const target = game.getCrushTargetId(id);
  return target ? String(target) : null;
},

isInRomanceCooldown(id) {
  const cd = gameData.romanceCooldown || {};
  const until = Number(cd[String(id)]?.untilDay);
  if (!Number.isFinite(until)) return false;
  return (gameData.day ?? 1) <= until;
},
setRomanceCooldown(id, days = 2) {
  gameData.romanceCooldown = gameData.romanceCooldown || {};
  const cur = gameData.day ?? 1;
  gameData.romanceCooldown[String(id)] = { untilDay: cur + Math.max(1, Math.floor(days)) };
},

getMeanAff(aId, bId) {
  return (game.getPairAff(aId, bId) + game.getPairAff(bId, aId)) / 2;
},

canStartCouple(aId, bId) {
  const A = String(aId), B = String(bId);
  if (A === B) return { ok: false, reason: "SAME_PERSON" };

  const aPartner = game.getPartnerId(A);
  const bPartner = game.getPartnerId(B);
  if (aPartner && String(aPartner) !== B) return { ok: false, reason: "A_ALREADY_COUPLED" };
  if (bPartner && String(bPartner) !== A) return { ok: false, reason: "B_ALREADY_COUPLED" };

  if (game.isInRomanceCooldown(A) || game.isInRomanceCooldown(B)) {
    return { ok: false, reason: "COOLDOWN" };
  }

  const aCrush = game.hasActiveCrush(A);
  if (aCrush && aCrush !== B) return { ok: false, reason: "A_HAS_OTHER_CRUSH", crushTargetId: aCrush };

  const bCrush = game.hasActiveCrush(B);
  if (bCrush && bCrush !== A) return { ok: false, reason: "B_HAS_OTHER_CRUSH", crushTargetId: bCrush };

  const mean = game.getMeanAff(A, B);
  if (mean < game.ROMANCE.COUPLE_MIN_MEAN_AFF) {
    return { ok: false, reason: "AFF_TOO_LOW", meanAff: mean };
  }

  return { ok: true, reason: null, meanAff: mean };
},

getRejectLineByReason(reason, info = {}) {
  const by = (id) => gameData.students.find(s => String(s.id) === String(id))?.name || "누군가";

  if (reason === "A_HAS_OTHER_CRUSH" || reason === "B_HAS_OTHER_CRUSH") {
    const tName = by(info.crushTargetId);
    return `“미안… 그건 받을 수 없을 것 같아. 난 이미 좋아하는 사람이 있거든”`;
  }
  if (reason === "A_ALREADY_COUPLED" || reason === "B_ALREADY_COUPLED") {
    return `“미안. 나… 이미 누군가랑 약속했어.”`;
  }
  if (reason === "AFF_TOO_LOW") {
    return `“…지금은, 아직 그런 단계는 아닌 것 같아.”`;
  }
  if (reason === "COOLDOWN") {
    return `“미안… 지금은 마음 정리가 먼저일 것 같아.”`;
  }
  return `“미안… 지금은 안 될 것 같아.”`;
},


getStudyEffMult(st){
  const d = st?.studyEffDebuff;
  if (!d) return 1;
  const until = Number(d.untilDay);
  const mult = Number(d.mult);
  if (!Number.isFinite(until) || !Number.isFinite(mult)) return 1;

  if ((gameData.day ?? 1) > until) {
    delete st.studyEffDebuff;
    return 1;
  }
  return clamp(mult, 0.25, 1.0);
},

setStudyEffDebuff(st, mult = 0.9, days = 1){
  if (!st) return;
  const curDay = gameData.day ?? 1;
  const untilDay = curDay + Math.max(1, Math.floor(days));

  const nextMult = clamp(Number(mult) || 1, 0.25, 1.0);

  if (st.studyEffDebuff) {
    st.studyEffDebuff.mult = Math.min(st.studyEffDebuff.mult, nextMult);
    st.studyEffDebuff.untilDay = Math.max(st.studyEffDebuff.untilDay, untilDay);
  } else {
    st.studyEffDebuff = { mult: nextMult, untilDay };
  }
},



recalcOverallAffection() {
  const sts = gameData.students || [];
  if (!sts.length) return;

  game.ensurePairAffForAll();

  for (const me of sts) {
    const others = sts.filter(s => String(s.id) !== String(me.id));
    if (!others.length) {
      me.current.affection = 0;
      continue;
    }

    let sum = 0;
    for (const o of others) sum += game.getPairAff(me.id, o.id);
    const avg = sum / others.length;

    me.current.affection = clamp(avg, 0, LIMITS.affection);
  }
},

seedPairAffByRelation(fromId, toId, type) {
  const A = String(fromId), B = String(toId);
  if (A === B) return;

  const ranges = {
    "연인":   { ab: [70, 88], ba: [70, 88] },
    "썸":     { ab: [50, 68], ba: [50, 68] },
    "절친":   { ab: [60, 80], ba: [60, 80] },
    "친구":   { ab: [35, 55], ba: [35, 55] },
    "라이벌": { ab: [18, 35], ba: [18, 35] },

    "짝사랑": { ab: [58, 80], ba: [12, 35] },
  };

  const r = ranges[type] || ranges["친구"];

  const curAB = game.getPairAff(A, B);
  const curBA = game.getPairAff(B, A);

  const nextAB = Math.max(curAB, randi(r.ab[0], r.ab[1]));
  game.setPairAff(A, B, nextAB);

  const nextBA = Math.max(curBA, randi(r.ba[0], r.ba[1]));
  game.setPairAff(B, A, nextBA);

  game.recalcOverallAffection();
},


    
tickCoupleLunchTalk() {
  const sts = gameData.students || [];
  if (sts.length < 2) return;

  const couples = [];
  for (let i = 0; i < sts.length; i++) {
    for (let j = i + 1; j < sts.length; j++) {
      const a = sts[i], b = sts[j];
      if (game.isCouple(a.id, b.id)) couples.push([a,b]);
    }
  }
  if (!couples.length) return;

  const times = clamp(randi(1, 3), 1, 3);

  for (let k = 0; k < times; k++) {
    if (Math.random() > 0.72) continue; 

    const [A, B] = pick(couples);
    const line = pick([
      `${A.name}와(과) ${B.name}은(는) 밥 먹다가도 계속 떠들었다`,
      `${A.name}이(가) ${B.name} 쪽으로 젓가락을 슬쩍 밀어줬다. 서로 웃었다.`,
      `${A.name}와(과) ${B.name}의 수다는 ‘내일 뭐 할래?’에서 끝이 없었다.`,
      `${A.name}이(가) ${B.name}한테만 들리게 뭔가 말했고, ${B.name}이(가) 웃었다.`,
    ]);

    ui.log(line, false, ["lunch","chat","romance","success"]);

    game.affectMutual(A, B, randi(2, 5), randi(2, 5));
    game.applyDelta(A, { affection: +1.2, stress: -0.6, mental: +0.4 });
    game.applyDelta(B, { affection: +1.2, stress: -0.6, mental: +0.4 });
  }

  ui.persist();
},

isCouple(aId, bId) {
  return game.getRelType(aId, bId) === "연인" && game.getRelType(bId, aId) === "연인";
},
goToNight() {
  gameData.time = "night";
  ui.log("", true, ["divider"]);
  ui.log(`=== 밤 (단톡방) ===`, true, ["time"]);
  ui.log("* 핸드폰 진동이 울린다.", true, ["night"]);

  ui.persist();
  ui.renderAll();

  setTimeout(() => ui.openPhone(), 800);
},

maybeRooftopAfterHomeroom() {
  const p = 0.40;
  if (Math.random() > p) return false;

  const sts = gameData.students || [];
  if (sts.length < 2) return false;

  const candidates = sts.filter(s =>
    ["romantic","rebell","social","bold","curious"].includes(s.persKey)
  );

  const pool = (candidates.length >= 2) ? candidates : sts;

  const count = Math.min(pool.length, (Math.random() < 0.7 ? 2 : 3));
  const picked = shuffle(pool.slice()).slice(0, count);

  picked.forEach(st => st.location = "rooftop");
  ui.log(`종례 후, ${picked.map(s => s.name).join(", ")}이(가) 옥상으로 올라간 것 같다…`, true, ["rooftop"]);

  ui.showChoicePanel({
    title: "종례 후, 옥상에서 무슨 일이 일어나는 것 같다",
    desc: "확인하러 갈까? 말까?",
    options: [
      {
        label: "확인한다",
        onClick: async () => {
        ui.removeChoicePanel();

        gameData.rooftopVisitCount = (gameData.rooftopVisitCount || 0) + 1;

        await game.playRooftopScene(picked);
        game.goToNight();
        },

      },
      {
        label: "관둔다",
        onClick: () => {
          ui.removeChoicePanel();
          ui.log("당신은 모르는 척 했다.", true, ["rooftop"]);
          gameData.students.forEach((st) => game.applyDelta(st, { stress: -1 }));
          game.sanitizeAllStats();
          ui.persist();
          ui.renderAll();

          game.goToNight();
        },
      },
    ],
  });

  ui.persist();
  return true;
},



  sanitizeAllStats() {
    gameData.students.forEach((s) => game.sanitizeStudentStats(s));
  },
  calcExamScores() {
  const list = (gameData.students || []).map(st => {
    const study = clamp(st.current?.study ?? 0, 0, LIMITS.study);
    const mental = clamp(st.current?.mental ?? 0, 0, LIMITS.mental);
    const stress = clamp(st.current?.stress ?? 0, 0, LIMITS.stress);

    let score =
      (study / LIMITS.study) * 70 +
      (mental / LIMITS.mental) * 20 -
      (stress / LIMITS.stress) * 15;

    score += randi(-3, 3);

    score = clamp(score, 0, 100);

    const grade =
      score >= 90 ? "A+" :
      score >= 80 ? "A"  :
      score >= 70 ? "B"  :
      score >= 60 ? "C"  :
      score >= 50 ? "D"  : "F";

    return { id: st.id, name: st.name, score, grade };
  });

  list.sort((a,b) => b.score - a.score);

  const avg = list.length ? (list.reduce((s,x)=>s+x.score,0)/list.length) : 0;
  return { list, avg: Math.round(avg * 10) / 10 };
},
async showExamScoreReport() {
  const { list, avg } = game.calcExamScores();

  ui.log("", true, ["divider"]);
  ui.log("📄 [시험 성적표]", true, ["exam","study"]);

  if (!list.length) {
    ui.log("학생이 없어 성적표를 출력할 수 없습니다.", true, ["exam"]);
    return;
  }

  const top = list.slice(0, Math.min(3, list.length));
  ui.log(`평균: ${avg}점`, true, ["exam","study"]);
  ui.log(`TOP: ${top.map(x => `${x.name}(${Math.round(x.score)} / ${x.grade})`).join(", ")}`, true, ["exam","study"]);

  const cap = Math.min(list.length, 12);
  for (let i = 0; i < cap; i++) {
    const x = list[i];
    ui.log(`- ${String(i+1).padStart(2,"0")}등 ${x.name} : ${Math.round(x.score)}점 (${x.grade})`, true, ["exam","study"]);
    await sleep(240);
  }

  if (list.length > cap) {
    ui.log(`…외 ${list.length - cap}명`, true, ["exam","study"]);
  }
  gameData.examResult = { avg, list };
  ui.persist();
},


affect(a, b, delta) {
  if (!a || !b) return;
  if (String(a.id) === String(b.id)) return;
  game.addPairAff(a.id, b.id, delta);
},

affectMutual(a, b, deltaAB, deltaBA = deltaAB) {
  if (!a || !b) return;
  if (String(a.id) === String(b.id)) return;
  game.addPairAff(a.id, b.id, deltaAB);
  game.addPairAff(b.id, a.id, deltaBA);
},
affectGroup(group, minDelta = 1, maxDelta = 3) {
  if (!Array.isArray(group) || group.length < 2) return;
  for (let i = 0; i < group.length; i++) {
    for (let j = 0; j < group.length; j++) {
      if (i === j) continue;
      game.addPairAff(group[i].id, group[j].id, randi(minDelta, maxDelta));
    }
  }
},

    logDailySchoolLine(whereTag = "daily") {
    const keys = Object.keys(DAILY_SCHOOL_LINES || {});
        if (!keys.length) return;

        const t = gameData.time;
        let key = "friends";
        if (t === "lunch" && Math.random() < 0.55) key = "store";
        else if ((t === "morning" || t === "afternoon") && Math.random() < 0.55) key = "hallway";
        else key = pick(keys);

        const line = pick(DAILY_SCHOOL_LINES[key] || []);
        if (!line) return;

        const tags = [whereTag, "daily", key];
        if (key === "friends") tags.push("friend");   

        ui.log(line, false, tags); 
    },
 
  pairKey(aId, bId) {
    return `${String(aId)}|${String(bId)}`;
  },

  getPairAff(aId, bId) {
    const k = game.pairKey(aId, bId);
    const v = gameData.pairAff?.[k];
    return clamp(num(v, 0), 0, 100);
  },

  setPairAff(aId, bId, val) {
  if (!gameData.pairAff) gameData.pairAff = {};
  const k = game.pairKey(aId, bId);
  gameData.pairAff[k] = clamp(num(val, 0), 0, 100);
  game.recalcOverallAffection();
},


    addPairAff(aId, bId, delta) {
    const cur = game.getPairAff(aId, bId);
    game.setPairAff(aId, bId, cur + num(delta, 0));
    },


  ensurePairAffForAll() {
    if (!gameData.pairAff) gameData.pairAff = {};
    const sts = gameData.students || [];
    for (const a of sts) {
      for (const b of sts) {
        if (a.id === b.id) continue;
        const k = game.pairKey(a.id, b.id);
        if (gameData.pairAff[k] == null) gameData.pairAff[k] = 0; 
      }
    }
  },



  applyDelta(st, d = {}) {
  if (!st?.current) return;

  if (d.study) {
    const mult = game.getStudyEffMult(st);
    const gain = d.study * mult;
    st.current.study = clamp(st.current.study + gain, 0, LIMITS.study);
  }

  if (d.stress) st.current.stress = clamp(st.current.stress + d.stress, 0, LIMITS.stress);
  if (d.mental) st.current.mental = clamp(st.current.mental + d.mental, 0, LIMITS.mental);
  if (d.affection) st.current.affection = clamp(st.current.affection + d.affection, 0, LIMITS.affection);
},


  /* ---------- Init ---------- */
  init() {
    const main = $("#screen-main");
    const gameScr = $("#screen-game");
    if (main) main.style.display = "none";
    if (gameScr) gameScr.style.display = "flex";

    const saved = storage.load();
    if (saved && saved.version === 1) gameData = saved;
    else gameData = createInitialState();

    game.sanitizeAllStats();
    game.ensurePairAffForAll();
    ui.persist();

    if (gameData.timeline.length === 0) {
      ui.pushLog("자 이것으로, 종례 끝! 다들 여름방학 잘 보내고!", { sys: true, tags: ["intro"] });
      ui.pushLog("참, 이번에 학교에서 몇명의 학생들을 뽑아 특별 교육을 진행한다더라.", { sys: true, tags: ["intro"] });
      ui.pushLog("1층에 명단 붙어있다니까, 다들 본인 이름 있는지 확인하고!", { sys: true, tags: ["intro"] });
      ui.pushLog("특별 교육 대상자는 모든 수업이 끝난 뒤에 여행 보내준다니까 너무 불만 갖지 말고!", {
        sys: true,
        tags: ["intro"],
      });
      ui.pushLog("SYSTEM : 학생 명단을 입력해주세요.", { sys: true, tags: ["intro"] });
      ui.persist();
    }

    ui.renderAll();

    const hasProgress = gameData.timeline.some((e) => e.tags?.includes("time"));
    if (!hasProgress && gameData.students.length > 0) {
      game.runMorning();
    }
  },
  studyDecay(st, amount, reasonTag = "decay") {
    if (!st?.current) return;
    const a = Math.abs(num(amount, 0));
    if (!a) return;
    st.current.study = clamp(st.current.study - a, 0, LIMITS.study);
  
  },


  /* ---------- Night Util ---------- */
  nightUtil: {
    hash32(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    },

    pickSeeded(arr, seedStr) {
      if (!arr || arr.length === 0) return "";
      const h = this.hash32(seedStr);
      return arr[h % arr.length];
    },

    pickSeededNoRepeat(arr, seedStr, usedSet, maxTry = 12) {
      if (!arr || arr.length === 0) return "";
      if (!usedSet) return this.pickSeeded(arr, seedStr);

      const base = this.hash32(seedStr);
      for (let k = 0; k < maxTry; k++) {
        const idx = (base + k * 97) % arr.length;
        const line = arr[idx];
        if (!usedSet.has(line)) {
          usedSet.add(line);
          return line;
        }
      }
      const fallback = arr[base % arr.length];
      usedSet.add(fallback);
      return fallback;
    },

    getNightUsedKey(day) {
      return `night_used_v1_day_${day}`;
    },

    loadNightUsedSet(day) {
      try {
        const raw = localStorage.getItem(this.getNightUsedKey(day));
        const list = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(list) ? list : []);
      } catch {
        return new Set();
      }
    },

    saveNightUsedSet(day, setObj) {
      try {
        localStorage.setItem(this.getNightUsedKey(day), JSON.stringify([...setObj]));
      } catch {}
    },
  },

  /* ---------- Ending ---------- */
  async runExamAndEnding() {
  ui.log(``, true, ["divider"]);

  await ui.logSeq(
    [
      `=== Day 25 시험 종료 ===`,
      "교실 공기가 이상하게 가벼웠다.",
      "누군가는 웃었고, 누군가는 말이 없었다.",
      "여름이… 끝나가고 있었다."
    ],
    { delay: 1200, sys: true, tags: ["exam"], slow: true } 
  );

  await game.showExamScoreReport();

  const ending = game.pickEndingType();
  if (ending === "A") await game.endingNormal();
  else if (ending === "B") await game.endingBad();
  else await game.endingTrue();

  await sleep(1600);

  ui.showEndingOverlay(gameData.ending?.title || "ENDING", gameData.ending?.lines || []);
},


  restartToFirstDay() {
    document.body.classList.remove("theme-sunset", "theme-deepblue", "theme-clearsky");

    const roster = gameData.students.map((s) => ({
      ...s,
      current: {
        study: clamp(s.potential.study * 12, 0, LIMITS.study),
        stress: 0,
        mental: clamp(70 + s.potential.mental * 6, 0, LIMITS.mental),
        affection: 0,
      },
      location: "classroom1",
    }));

    const rel = gameData.relations.slice();
    gameData = createInitialState();
    gameData.students = roster;
    gameData.relations = rel;

    ui.pushLog("자 이것으로, 종례 끝! 다들 여름방학 잘 보내고!", { sys: true, tags: ["intro"] });
    ui.pushLog("참, 이번에 학교에서 몇명의 학생들을 뽑아 특별 교육을 진행한다더라.", { sys: true, tags: ["intro"] });
    ui.pushLog("1층에 명단 붙어있다니까, 다들 본인 이름 있는지 확인하고!", { sys: true, tags: ["intro"] });

    game.sanitizeAllStats();
    ui.persist();
    ui.renderAll();
  },

  pickEndingType() {
    const avg = game.avgStats();
    const unresolved = gameData.tensions.filter((t) => !t.resolved).length;

    const normalOK = avg.study >= 280 && avg.stress <= 45 && avg.mental >= 55;
    const badOK = avg.stress >= 65 || avg.mental <= 38 || gameData.conflictCount >= 6 || unresolved >= 3;
    const trueOK = avg.mental >= 60 && avg.stress <= 50 && (gameData.rooftopVisitCount || 0) === 0;;

    if (trueOK) return "C";
    if (badOK) return "B";
    if (normalOK) return "A";
    return "A";
  },

  async endingNormal() {
     document.body.classList.add("theme-sunset");

    const low = gameData.students.slice().sort((a, b) => a.current.study - b.current.study)[0];

    await ui.logSeq(
        ["결과는… 나쁘지 않았다.", "누군가는 ‘생각보다 할 만했네’라고 말했고,", "누군가는 조용히 고개를 끄덕였다."],
        { delay: 1200, sys: true, tags: ["ending", "A"], slow: true }
        );

        await sleep(1200);

        await ui.logSeq(
        [`다음날, Day 26 아침.`, "출석부를 펼쳤는데—", `…${low?.name || "한 학생"}이(가) 나오지 않았다.`],
        { delay: 1350, sys: true, tags: ["ending", "A"], slow: true }
        );


    gameData.ending = {
      type: "A",
      title: "노말 엔딩 — 여름의 끝",
      lines: [
        "시험은 끝났고, 여름은 조용히 지나갔다.",
        "하지만 어떤 끝은, 아직 정리되지 않은 마음을 남긴다.",
        `${low?.name || "그 아이"}의 빈 자리는, 생각보다 오래 눈에 밟혔다.`,
        "…여름은 정말 끝난 걸까?",
      ],
    };
  },

  async endingBad() {
    document.body.classList.add("theme-deepblue");
    const missing = (() => {
      const sorted = gameData.students.slice().sort((a, b) => (a.current.mental + (100 - a.current.stress)) - (b.current.mental + (100 - b.current.stress)));
      return sorted[0];
    })();

    await ui.logSeq(["단톡방은 조용했다.", "누군가가 말을 꺼내려다… 지웠다.", "읽음 숫자는 하나도 늘지 않았다."], {
      delay: 750,
      sys: true,
      tags: ["ending", "B"],
    });

    await sleep(900);

    await ui.logSeq([`다음날, Day 26 아침.`, "한참을 지나도 교실 문이 열리지 않았다.", `교실은 조용하고 바람만 들어오고 있었다.`, "생각은 깊어져만 갔다."], {
      delay: 850,
      sys: true,
      tags: ["ending", "B"],
    });

    gameData.ending = {
      type: "B",
      title: "배드 엔딩 — 조용한 붕괴",
      lines: [
        "서로를 다치게 할 생각은 없었다.",
        "그런데도 마음은 자꾸 엇갈렸다.",
        `어쩌면 내가, 그들의 추억을 망친 걸지도 모른다.`,
        "다시 돌아간다면, 내가 바꿀 수 있지 않았을까.",
      ],
    };
  },

  async endingTrue() {
    document.body.classList.add("theme-clearsky");
    await ui.logSeq(["시험이 끝나고, 누군가가 웃었다.", "그들은 생각보다 잘 버텨냈다는 사실을 뒤늦게 깨달았다.", "그 깨달음 하나로 숨이 놓였다."], {
      delay: 700,
      sys: true,
      tags: ["ending", "C"],
    });

    await sleep(900);

    await ui.logSeq(["점심시간의 그 작은 상담들.", "어색했던 날마다 누군가가 중간에서 손을 내밀었던 것.", "결국 그게, 이 여름을 바꿔놨다."], {
      delay: 700,
      sys: true,
      tags: ["ending", "C"],
    });

    gameData.ending = {
      type: "C",
      title: "트루 엔딩 — 우리가 만든 여름",
      lines: [
        "완벽하진 않았지만, 우리는 서로를 놓지 않았다.",
        "서먹해진 사이를 다시 묶는 건 거창한 사건이 아니라,",
        "점심시간의 짧은 한마디였다.",
        "…그리고 문득, 이런 생각이 든다.",
        "‘우린 우리만의 좋은 추억을 남겼으니까. 그럼 그걸로 된거 아닐까?’",
      ],
    };
  },
  // ===============================
// Relationship rules helpers
// ===============================
getPartnerId(id) {
  const rels = gameData.relations || [];
  const myCouple = rels.find(r => String(r.fromId) === String(id) && r.type === "연인");
  if (!myCouple) return null;

  const otherId = myCouple.toId;
  const back = rels.find(r => String(r.fromId) === String(otherId) && String(r.toId) === String(id) && r.type === "연인");
  return back ? otherId : null;
},

isInCouple(id) {
  return !!game.getPartnerId(id);
},

getCrushTargetId(fromId) {
  const rels = gameData.relations || [];
  const r = rels.find(x => String(x.fromId) === String(fromId) && x.type === "짝사랑");
  return r ? r.toId : null;
},

getCrushOwnerId(targetId) {
  const rels = gameData.relations || [];
  const r = rels.find(x => String(x.toId) === String(targetId) && x.type === "짝사랑");
  return r ? r.fromId : null;
},

isConfessionBlockedByCrush(aId, bId) {
  const aCrush = game.getCrushTargetId(aId);
  if (aCrush && String(aCrush) !== String(bId)) {
    return { blocked: true, reason: "A_HAS_OTHER_CRUSH" };
  }

  const owner = game.getCrushOwnerId(bId);
  if (owner && String(owner) !== String(aId)) {
    return { blocked: true, reason: "B_ALREADY_TARGETED_BY_OTHER" };
  }

  return { blocked: false, reason: null };
},

logNarr(text, tags = []) {
  ui.log(String(text ?? ""), false, tags);
},


  /* ---------- Relationships / Stats ---------- */
  avgStats() {
    const n = gameData.students.length || 1;
    const sum = gameData.students.reduce(
      (acc, s) => {
        acc.study += s.current.study;
        acc.stress += s.current.stress;
        acc.mental += s.current.mental;
        acc.affection += s.current.affection;
        return acc;
      },
      { study: 0, stress: 0, mental: 0, affection: 0 }
    );

    return {
      study: sum.study / n,
      stress: sum.stress / n,
      mental: sum.mental / n,
      affection: sum.affection / n,
    };
  },

  getPers(st) {
    return PERSONALITIES.find((p) => p.key === st.persKey) || PERSONALITIES[0];
  },

  classroomLoc(st) {
    const g = String(st.grade || "1");
    if (g === "2") return "classroom2";
    if (g === "3") return "classroom3";
    return "classroom1";
  },

  rollWeather() {
    const w = pick(WEATHER);
    gameData.weatherToday = w;
    ui.setWeatherBadge();
    return w;
  },

  assignLocationsByTime() {
    const t = gameData.time;
    gameData.students.forEach((st) => {
      const myClass = game.classroomLoc(st);

      if (t === "morning") {
        const pool = [myClass, myClass, myClass, myClass, "yard", "infirmary"];
        st.location = pick(pool);
      } else if (t === "lunch") {
        st.location = "cafeteria";
      } else if (t === "afternoon") {
        const pool = [myClass, myClass, myClass, "yard", "yard", "rooftop", "infirmary"];
        st.location = pick(pool);
      } else if (t === "homeroom") {
        st.location = myClass;
      }
    });
  },

  makeAfternoonAction(st) {
    const stress = st.current.stress;
    const dili = st.potential.dili;
    const studyTalent = st.potential.study;
    const luck = st.potential.luck;

    const base = [
      { key: "study", label: "공부", w: 42 },
      { key: "grind", label: "불타게공부", w: 18 },
      { key: "exercise", label: "운동", w: 22 },
      { key: "skip", label: "땡땡이", w: 12 },
      { key: "crush", label: "설렘멘트", w: 6 },
      { key: "sleep", label: "수업시간잠", w: 10 },
    ].map((x) => ({ ...x }));

    if (stress >= 65) {
      base.find((x) => x.key === "exercise").w += 18;
      base.find((x) => x.key === "skip").w += 10;
      base.find((x) => x.key === "study").w -= 12;
      base.find((x) => x.key === "sleep").w += 12;
    }

    if (dili >= 4 || studyTalent >= 4) {
      base.find((x) => x.key === "grind").w += 10;
      base.find((x) => x.key === "study").w += 6;
      base.find((x) => x.key === "skip").w -= 4;
    }

    if (luck >= 4) base.find((x) => x.key === "crush").w += 6;

    if (st.persKey === "nerd") base.find((x) => x.key === "study").w += 10;
    if (st.persKey === "lazy") base.find((x) => x.key === "skip").w += 8;
    if (st.persKey === "sunny") base.find((x) => x.key === "crush").w += 6;
    if (st.persKey === "calm") base.find((x) => x.key === "exercise").w += 6;
    if (st.persKey === "romantic") base.find(x=>x.key==="crush").w += 12;
    if (st.persKey === "social")   base.find(x=>x.key==="crush").w += 6;
    if (luck >= 4)                 base.find(x=>x.key==="crush").w += 6;

    const sum = base.reduce((a, x) => a + x.w, 0);
    let r = Math.random() * sum;
    for (const it of base) {
      r -= it.w;
      if (r <= 0) return it.key;
    }
    return base[base.length - 1].key;
  },

  /* ---------- Conflict / Counsel ---------- */
  makeTension(a, b, reason = "말싸움") {
    if (!a || !b) return false;
    if (a.id === b.id) return false;

    const exists = gameData.tensions.some(
      (t) =>
        !t.resolved &&
        ((t.aId === a.id && t.bId === b.id) || (t.aId === b.id && t.bId === a.id))
    );
    if (exists) return false;

    gameData.tensions.push({ aId: a.id, bId: b.id, dayMade: gameData.day, resolved: false, reason });
    gameData.conflictCount += 1;


    game.applyDelta(a, { stress: randi(8, 16), mental: -randi(2, 6) });
    game.applyDelta(b, { stress: randi(8, 16), mental: -randi(2, 6) });
    game.affectMutual(a, b, -randi(4,8), -randi(4,8));
    
    return true;
  },

  resolveTension(t, helperName = "누군가") {
    t.resolved = true;
    gameData.counselSuccess += 1;

    const A = gameData.students.find((s) => s.id === t.aId);
    const B = gameData.students.find((s) => s.id === t.bId);
    if (A && B) game.affectMutual(A, B, randi(3,7), randi(3,7));

    const helper = gameData.students.find(s => s.name === helperName);
    if (helper && A) game.affect(A, helper, randi(2,5));
    if (helper && B) game.affect(B, helper, randi(2,5));


    if (A) game.applyDelta(A, { stress: -randi(6, 14), mental: +randi(2, 7), affection: +randi(1, 4) });
    if (B) game.applyDelta(B, { stress: -randi(6, 14), mental: +randi(2, 7), affection: +randi(1, 4) });

    ui.log(`${helperName}의 한마디로, 어색했던 공기가 조금 풀렸다.`, false, ["lunch", "counsel"]);
  },

  maybeConflictEvent() {
    if (gameData.students.length < 2) return;

    const unresolved = gameData.tensions.filter((t) => !t.resolved).length;
    if (unresolved >= 3) return;

    const avgStress = game.avgStats().stress;
    const p = clamp(0.18 + (avgStress - 45) * 0.004, 0.12, 0.32);
    if (Math.random() > p) return;

    const [a, b] = shuffle(gameData.students).slice(0, 2);

    const reasons = [
      "자리 때문에 말이 섞였다",
      "단톡에서의 말투가 계속 마음에 걸렸다",
      "사소한 농담이 예민하게 닿았다",
      "“그 말… 좀 그렇지 않아?” 라는 말이 먼저 나왔다",
    ];

    const ok = game.makeTension(a, b, "말싸움");
    if (!ok) return;

    ui.log(`⚡ ${a.name}과(와) ${b.name} 사이가 조금 서먹해졌다. (${pick(reasons)})`, false, ["conflict"]);
  },

  narratePair(aName, bName, templateKey) {
    const A = aName || "누군가";
    const B = bName || "누군가";
    const topics = ["다가오는 시험", "오늘의 날씨", "여름방학 계획", "좋아하는 노래", "같은 반 아이들", "요즘 유행"];
    const t = pick(topics);

    const T = {
      chat: `${A}과(와) ${B}은(는) 재밌게 웃으며 수다를 떨었다.`,
      debate: `${A}과(와) ${B}은(는) <${t}>에 대해 진지한 토론을 나누었다.`,
      comfort: `${A}과(와) ${B}은(는) 서로를 배려하며 분위기를 가라앉혔다.`,
      awkward: `${A}과(와) ${B} 사이에는 잠깐 어색한 공기가 흘렀다.`,
      crush: `${A}은(는) ${B}을(를) 의식하며 말을 고르다 결국 웃어버렸다.`,
    };

    return T[templateKey] || T.chat;
  },
  makePairTalkEvent(where = "daily", pBase = 0.35) {
  if ((gameData.students?.length || 0) < 2) return;

  const avg = game.avgStats();
  const bonus = clamp((avg.affection - 30) * 0.004, -0.05, 0.18); // 전체호감 높으면↑
  const stressPenalty = clamp((avg.stress - 55) * 0.003, 0, 0.12); // 스트레스 높으면↓
  const p = clamp(pBase + bonus - stressPenalty, 0.12, 0.72);
  if (Math.random() > p) return;

  const [a, b] = shuffle(gameData.students.slice()).slice(0, 2);
  if (!a || !b) return;

  const meanAff = (game.getPairAff(a.id, b.id) + game.getPairAff(b.id, a.id)) / 2;

  let kind = "chat";
  if (meanAff >= 70) kind = pick(["comfort", "crush", "chat"]);
  else if (meanAff >= 40) kind = pick(["chat", "debate", "chat"]);
  else kind = pick(["awkward", "debate", "awkward"]);

  const line = game.narratePair(a.name, b.name, kind);

  const tags = [where, "friend", "chat"];
  if (kind === "crush") tags.push("romance");
  if (kind === "awkward") tags.push("quiet");

  ui.log(line, false, tags);

  if (kind === "comfort") game.affectMutual(a, b, randi(2, 5), randi(2, 5));
  else if (kind === "crush") game.affectMutual(a, b, randi(3, 7), randi(1, 5));
  else if (kind === "chat") game.affectMutual(a, b, randi(1, 4), randi(1, 4));
  else if (kind === "debate") game.affectMutual(a, b, randi(0, 3), randi(0, 3));
  else if (kind === "awkward") game.affectMutual(a, b, randi(-2, 1), randi(-2, 1));

  ui.persist();
},


  /* ---------- Daily Flow ---------- */
  runMorning() {
  gameData.time = "morning";
  gameData.pendingTeacherChoice = false;
  gameData.nightContext.comfortTarget = null;

  ui.logDayHeader();

  const w = game.rollWeather();
  ui.log(``, true, ["divider"]);
  ui.log(`=== Day ${gameData.day} 아침 ===`, true, ["time"]);
  ui.log(`🌤️ 오늘 날씨: ${w}`, true, ["weather"]);
    game.logDailySchoolLine("morning");


  if (w === "비" || w === "소나기") {
    ui.log("비 냄새가 교실까지 들어왔다. 기분이 조금 눅눅해졌다.", true, ["weather"]);
    gameData.students.forEach(st => {
      st.current.stress = clamp(st.current.stress + 3, 0, LIMITS.stress);
      st.current.mental = clamp(st.current.mental - 1.5, 0, LIMITS.mental);
    });
  } else if (w === "맑음") {
    ui.log("창밖 하늘이 유난히 맑았다. 괜히 기대가 생기는 아침.", true, ["weather"]);
    gameData.students.forEach(st => {
      st.current.mental = clamp(st.current.mental + 1.2, 0, LIMITS.mental);
    });
  }

  game.assignLocationsByTime();

const groupTimes = clamp(
  (gameData.students.length >= 10 ? randi(2, 3) : randi(1, 2)),
  1,
  3
);

for (let k = 0; k < groupTimes; k++) {
  if (gameData.students.length < 2) break;

  const group = shuffle(gameData.students.slice()).slice(0, (Math.random() < 0.75 ? 2 : 3));
  const names = group.map(s => s.name).join(", ");

  const ev = pick([
    { tag: "store", text: `${names}은(는) 매점에서 아이스크림을 나눠 먹었다. (괜히 친해진 느낌)` },
    { tag: "walk",  text: `${names}은(는) 복도를 천천히 걸었다. 소란이 멀어졌다.` },
    { tag: "tmi",   text: `${names}은(는) 아무 의미 없는 TMI로 웃었다.` },
    { tag: "snack", text: `${names}은(는) 간식을 몰래 교환했다.` },
    { tag: "study", text: `${names}은(는) 잠깐 같이 문제를 맞춰 봤다. 의외로 집중이 잘 됐다.` },
    { tag: "photo", text: `${names}은(는) 창가에서 사진을 찍었다.` },
    { tag: "rumor", text: `${names}은(는) “그 소문 들었어?”로 시작했다가 결론 못 냈다.` },
  ]);


  ui.log(`${ev.text}`, false, ["morning", "friend", "daily", ev.tag]);

  group.forEach(st => {
    if (ev.tag === "study") game.applyDelta(st, { study: 1.5 + st.potential.study * 0.3, stress: +0.6 });
    else game.applyDelta(st, { stress: -1.6, mental: +0.8, affection: +0.6 });
    

    });
    game.affectGroup(group, 1, (ev.tag === "study" ? 2 : 3));   
}


gameData.students.forEach(st => {
  const vibe = pick([
    "조금 졸려 보였다.",
    "괜히 말이 없었다.",
    "오늘은 컨디션이 좋아 보였다.",
    "누군가를 의식하는 듯 했다.",
    "책상을 정리하느라 시간을 썼다.",
    "필통을 뒤적이며 멍하니 창밖을 봤다."
  ]);

  ui.log(`${st.name}은(는) ${vibe}`, false, ["morning"]);

  const drift = (st.potential.mental * 0.15) - (st.current.stress * 0.02);
  st.current.mental = clamp(st.current.mental + drift, 0, LIMITS.mental);
});

    game.makePairTalkEvent("lunch", 0.70);
    game.makePairTalkEvent("lunch", 0.55);
    game.makePairTalkEvent("lunch", 0.45);


  ui.persist();
  ui.renderAll();
},


  runLunch() {
  gameData.time = "lunch";
  ui.log(``, true, ["divider"]);
  ui.log(`=== Day ${gameData.day} 점심 ===`, true, ["time"]);

  gameData.students.forEach(st => {
    const roll = Math.random();
    if (roll < 0.75) st.location = "cafeteria";
    else if (roll < 0.90) st.location = "yard";
    else st.location = "rooftop";
  });

  ui.log("급식실이 소란스러웠다. 누군가는 웃고, 누군가는 조용히 밥을 먹었다.", true, ["lunch"]);
    game.logDailySchoolLine("lunch");
  gameData.students.forEach(st => {
    const pers = game.getPers(st).key;
    const stress = st.current.stress;

    let act = "eat";
    if (stress >= 65 && Math.random() < 0.30) act = "quiet";
    if (["nerd","logical","perfection"].includes(pers) && Math.random() < 0.35) act = "study";
    if (["social","sunny","funny"].includes(pers) && Math.random() < 0.55) act = "talk";
    if (st.location === "rooftop" && Math.random() < 0.45) act = "rooftop";
    if (st.location === "yard" && Math.random() < 0.45) act = "walk";

    const locName = LOCATIONS[st.location] || st.location;

    if (act === "talk") {
      const line = pick([
        "밥 먹으면서 수다를 떨었다.",
        "단톡 얘기로 깔깔 웃었다.",
        "친구들 얘기를 듣다가 자기도 한마디 보탰다.",
        "쓸데없는 얘기를 했지만, 이상하게 기분이 좋아졌다."
      ]);
      ui.log(`${st.name}은(는) ${locName}에서 ${line}`, false, ["lunch","chat"]);
      st.current.stress = clamp(st.current.stress - 1.5, 0, LIMITS.stress);
      st.current.mental = clamp(st.current.mental + 1.2, 0, LIMITS.mental);
      
    const mates = gameData.students.filter(x => x.id !== st.id && x.location === st.location);
    const mate = mates.length ? pick(mates) : null;
    if (mate) game.affectMutual(st, mate, randi(1,3), randi(1,3));

    }
    else if (act === "study") {
      const line = pick([
        "밥을 빨리 먹고 문제집을 펼쳤다.",
        "급식실 한쪽에서 조용히 요점만 외웠다.",
        "친구들 얘기보다 책이 더 편했다.",
        "‘딱 10분만’ 하려다가 진짜로 10분 했다."
      ]);
      ui.log(`${st.name}은(는) ${locName}에서 ${line}`, false, ["lunch","study"]);
      st.current.study  = clamp(st.current.study + (2.0 + st.potential.study * 0.8), 0, LIMITS.study);
      st.current.stress = clamp(st.current.stress + 1.8, 0, LIMITS.stress);
    }
    else if (act === "rooftop") {
      const line = pick([
        "옥상 바람을 맞으며 숨을 골랐다.",
        "난간에 기대서 한동안 말이 없었다.",
        "잠깐 하늘 보고 내려왔다.",
        "누가 오나 기다리듯 주변을 둘러봤다."
      ]);
      ui.log(`${st.name}은(는) 옥상에서 ${line}`, false, ["lunch","rooftop"]);
      st.current.stress = clamp(st.current.stress - 2.5, 0, LIMITS.stress);
      st.current.mental = clamp(st.current.mental + 1.5, 0, LIMITS.mental);
    }
    else if (act === "walk") {
      const line = pick([
        "운동장을 한 바퀴 돌았다.",
        "햇빛이 부담스러워 그늘만 골라 걸었다.",
        "걷다가 친구랑 마주쳐서 같이 웃었다.",
        "잠깐 바깥 공기를 마시고 돌아왔다."
      ]);
      ui.log(`${st.name}은(는) 운동장에서 ${line}`, false, ["lunch","walk"]);
      st.current.stress = clamp(st.current.stress - 3.5, 0, LIMITS.stress);
      st.current.mental = clamp(st.current.mental + 1.8, 0, LIMITS.mental);
    }
    else if (act === "quiet") {
      const line = pick([
        "조용히 밥만 먹었다.",
        "말 걸어도 고개만 끄덕였다.",
        "기분이 가라앉아도 티를 내지 않았다.",
        "밥 맛이 잘 느껴지지 않았다."
      ]);
      ui.log(`${st.name}은(는) ${locName}에서 ${line}`, false, ["lunch","quiet"]);
      st.current.mental = clamp(st.current.mental - 0.8, 0, LIMITS.mental);
      st.current.stress = clamp(st.current.stress + 0.8, 0, LIMITS.stress);
    }
    else { 
      const line = pick([
        "그냥 밥을 먹었다.",
        "국이 너무 뜨거워서 잠깐 멈췄다.",
        "반찬을 남길까 말까 고민했다.",
        "밥 먹고 나니 조금 살 것 같았다."
      ]);
      ui.log(`${st.name}은(는) ${locName}에서 ${line}`, false, ["lunch"]);
      st.current.stress = clamp(st.current.stress - 1.0, 0, LIMITS.stress);
    }

    if (act !== "study") {
      const decay = clamp(0.6 + (stress >= 70 ? 0.8 : 0) + (pers === "lazy" ? 0.6 : 0), 0.4, 2.2);
      game.studyDecay(st, decay, "lunchNoStudy");
    }

  });

  const pending = gameData.tensions.filter(t => !t.resolved);
  if (pending.length > 0 && Math.random() < 0.75) {
    const t = pick(pending);
    const A = gameData.students.find(s => s.id === t.aId);
    const B = gameData.students.find(s => s.id === t.bId);

    const helper =
      gameData.students.find(s => ["kind","calm","social"].includes(s.persKey) && s.id !== t.aId && s.id !== t.bId)
      || gameData.students.find(s => s.id !== t.aId && s.id !== t.bId)
      || null;

    const base = 0.58
      + (helper && helper.persKey === "kind" ? 0.14 : 0)
      + (helper && helper.persKey === "calm" ? 0.10 : 0)
      + (helper && helper.persKey === "social" ? 0.08 : 0)
      + ((A?.current.mental ?? 50) - 50) * 0.004
      + ((B?.current.mental ?? 50) - 50) * 0.004;

    const ok = Math.random() < clamp(base, 0.35, 0.85);

    if (ok) {
      ui.log(game.narratePair(helper?.name, A?.name, "comfort"), false, ["lunch","counsel"]);
      ui.log(game.narratePair(A?.name, B?.name, "awkward"), false, ["lunch","counsel"]);
      game.resolveTension(t, helper?.name || "누군가");
    } else {
        
        if (helper && A) game.affect(A, helper, -randi(1,3));
        if (helper && B) game.affect(B, helper, -randi(1,3));
        if (A && B) game.affectMutual(A, B, -randi(1,4), -randi(1,4));

      ui.log(`${helper?.name || "누군가"}의 말은 닿지 않았다. 어색함은 조금 더 길어졌다.`, false, ["lunch","counsel","fail"]);
    }
  }
  game.tickCoupleLunchTalk(); 

  game.makePairTalkEvent("lunch", 0.55);

  game.runRooftopConfessionChoice();
  ui.persist();
  ui.renderAll();
},


  runAfternoon() {
    gameData.time = "afternoon";
    ui.log("", true, ["divider"]);
    ui.log(`=== Day ${gameData.day} 오후 ===`, true, ["time"]);

    game.assignLocationsByTime();
    game.runRooftopConfessionChoice();

    gameData.students.forEach((st) => {
    const action = game.makeAfternoonAction(st);
    game.applyAfternoonAction(st, action);

    const drift = st.potential.mental * 0.35 - st.current.stress * 0.05;
    game.applyDelta(st, { mental: drift });
    });

    game.maybeConflictEvent();
    game.makePairTalkEvent("afternoon", 0.45);

    game.runRooftopConfessionChoice();

    game.sanitizeAllStats();
    ui.persist();
    ui.renderAll();
  },

  runHomeroom() {
    gameData.time = "homeroom";
    ui.log("", true, ["divider"]);
    ui.log(`=== Day ${gameData.day} 종례 ===`, true, ["time"]);

    ui.log("종례 시간. 선생님의 선택 하나가 오늘의 분위기를 바꾼다.", true, ["homeroom"]);
    gameData.pendingTeacherChoice = true;

    ui.persist();
    ui.renderAll();
    ui.showTeacherChoicePanel();
  },

  runNight() {
    gameData.time = "night";
    ui.log("", true, ["divider"]);
    ui.log(`=== Day ${gameData.day} 밤(단톡) ===`, true, ["time"]);
    ui.log("📱 폰이 울렸다. 단톡방은 늘, 생각보다 솔직했다.", true, ["night"]);

    setTimeout(() => ui.openPhone(), 250);

    ui.persist();
    ui.renderAll();
  },

  applyAfternoonAction(st, action) {
        if (action === "sleep") {
      st.location = game.classroomLoc(st);
      ui.log(`${st.name}은(는) 책상에 엎드려 잠깐 잠들었다. 칠판 소리가 멀어졌다.`, false, ["afternoon","sleep","daily"]);
      game.applyDelta(st, { stress: -6.5, mental: +3.2 });
      game.studyDecay(st, 6.0 + (st.persKey === "lazy" ? 1.2 : 0), "sleepNoStudy");

      if (Math.random() < 0.18) {
        ui.log(`${st.name}은(는) 선생님과 눈이 마주쳤다. (순간 공기가 얼었다)`, false, ["afternoon","sleep","caught"]);
        game.applyDelta(st, { stress: +10, mental: -4 });
        gameData.nightContext.comfortTarget = { name: st.name, reason: "sleepCaught" };
      }
      return;
    }

    if ((action === "study" || action === "grind") && ["yard", "rooftop"].includes(st.location)) {
      st.location = game.classroomLoc(st);
    }

    if (action === "study") {
      ui.log(`${st.name}은(는) 자신의 교실에서 묵묵히 공부했다.`, false, ["afternoon", "study"]);
      game.applyDelta(st, { study: 6 + st.potential.study * 2 + Math.random() * 6, stress: 4 - st.potential.mental * 0.4 });
      return;
    }

    if (action === "grind") {
      ui.log(`${st.name}은(는) 자신의 교실 불타게 공부했다. 펜 소리만 들렸다.`, false, ["afternoon", "study", "intense"]);
      game.applyDelta(st, {
        study: 14 + st.potential.study * 3 + st.potential.dili * 2 + Math.random() * 8,
        stress: 9 - st.potential.mental * 0.3,
        mental: -2,
      });
      return;
    }

    if (action === "exercise") {
      if (st.location !== "yard") st.location = "yard";
      ui.log(`${st.name}은(는) 운동장으로 향했다. 숨이 차오르자 머리가 맑아졌다.`, false, ["afternoon", "exercise"]);

      game.applyDelta(st, { stress: -(10 + st.potential.mental * 1.2), mental: 4 + st.potential.mental * 1.0 });
      game.studyDecay(st, 1.8 + (st.persKey === "lazy" ? 0.6 : 0), "exerciseNoStudy");

      if (Math.random() < 0.22) {
        ui.log(`${st.name}은(는) 운동하다가 살짝 다쳤다. 티는 안 냈지만 표정이 잠깐 굳었다.`, false, ["afternoon", "injury"]);
        game.applyDelta(st, { mental: -5, stress: +6 });
        st.location = "infirmary";
        ui.log(`${st.name}은(는) 보건실로 갔다. 소독약 냄새가 여름처럼 싫었다.`, false, ["afternoon", "infirmary"]);
        game.applyDelta(st, { stress: -3 });
      }
      return;
    }

    if (action === "skip") {
      ui.log(`${st.name}은(는) 오늘 몰래 땡땡이를 쳤다…`, false, ["afternoon", "skip", "daily"]);

        game.applyDelta(st, { stress: -(6 + Math.random() * 6), mental: +1.2 });
        game.studyDecay(st, 4.5 + (st.persKey === "rebell" ? 1.0 : 0), "skipNoStudy");

        if (Math.random() < 0.38 && gameData.students.length >= 2) {
        const buddy = pick(gameData.students.filter(x => x.id !== st.id));
        if (buddy) {
            ui.log(`${st.name}과(와) ${buddy.name}은(는) 매점에 숨어들어 간식을 나눠 먹었다.`, false, ["afternoon", "friend", "daily"]);
            game.applyDelta(st, { affection: +1.5, stress: -1.2 });
            game.applyDelta(buddy, { affection: +1.2, stress: -0.8 });
        }
        }

      if (Math.random() < 0.22) {
        ui.log(`${st.name}은(는) 결국 들켰다… 교실 공기가 잠깐 차갑게 식었다.`, false, ["afternoon", "caught"]);
        game.applyDelta(st, { stress: +12, mental: -7 });
        gameData.nightContext.comfortTarget = { name: st.name, reason: "caught" };
      }
      return;
    }

    if (action === "crush") {
      const target = pick(gameData.students.filter((x) => x.id !== st.id));
      if (game.isInCouple(st.id)) {
      ui.log(`${st.name}은(는) 괜히 설레는 생각이 들었지만… 선을 지켰다.`, false, ["afternoon","romance","quiet"]);
      game.studyDecay(st, 0.8, "coupleNoFlirt");
      return;
    }

      if (!target) {
        ui.log(`${st.name}은(는) 오늘 괜히 설레는 생각을 하며 하루를 보냈다.`, false, ["afternoon", "romance"]);
        game.studyDecay(st, 1.2, "crushNoStudy");
        game.affect(st, target, randi(4,9));     
       
        return;
      }

      const p = clamp(
        0.46 + (st.potential.luck - 3) * 0.08 + (st.current.mental / 100) * 0.2 - (st.current.stress / 100) * 0.15,
        0.2,
        0.78
      );
      const ok = Math.random() < p;

      if (ok) {
        ui.log(`${st.name}은(는) ${target.name}에게 설레는 멘트를 던졌고… 분위기가 묘하게 좋아졌다.`, false, ["afternoon", "romance", "success"]);
        game.applyDelta(st, { stress: -4, mental: +2, affection: +4 });
        game.applyDelta(target, { affection: +2 });
        game.affect(st, target, randi(4,9));     
        game.affect(target, st, randi(2,6));     

      } else {
        ui.log(`${st.name}은(는) ${target.name}에게 설레는 멘트를 준비했지만… 말이 끝까지 나오지 않았다.`, false, ["afternoon", "romance", "fail"]);
        game.applyDelta(st, { stress: +8, mental: -6 });
        gameData.nightContext.comfortTarget = { name: st.name, reason: "crushFail" };
        
        game.affect(st, target, randi(1,4));
        game.affect(target, st, -randi(1,4));

      }
      return;
    }
  },


runRooftopConfessionChoice() {
   gameData._confessionTickKey = gameData._confessionTickKey || {};
  const tickKey = `D${gameData.day}|T${gameData.time}`;
  if (gameData._confessionTickKey[tickKey]) return false;
  gameData._confessionTickKey[tickKey] = true;

  const rels = Array.isArray(gameData.relations) ? gameData.relations : [];
  const crushes = rels.filter(r => r && r.type === "짝사랑");

  if (!crushes.length) return false;
  if ((gameData.students?.length || 0) < 2) return false;

  const candidates = [];
  for (const r of crushes) {
    const fromId = r.fromId;
    const toId = r.toId;
    if (String(fromId) === String(toId)) continue;

    const A = gameData.students.find(s => String(s.id) === String(fromId));
    const B = gameData.students.find(s => String(s.id) === String(toId));
    if (!A || !B) continue;

    if (game.isCouple(A.id, B.id)) continue;
  const block = game.isConfessionBlockedByCrush(A.id, B.id);
    if (block?.blocked && block.reason === "A_HAS_OTHER_CRUSH") continue;

    if (game.isInRomanceCooldown(A.id) || game.isInRomanceCooldown(B.id)) continue;

    const a2b = game.getPairAff(A.id, B.id);
    if (a2b < 60) continue; 
function romanceConfessionBoost(aId, bId){
  const ab = game.getRelType(aId, bId);
  const ba = game.getRelType(bId, aId);

  let add = 0;    
  let mult = 1.0; 

  const abSome = (ab === "썸");
  const baSome = (ba === "썸");

  if (abSome || baSome) {
    add += 0.06;  
    mult *= 1.35;      
    if (abSome && baSome) { 
      add += 0.05;     
      mult *= 1.15;   
    }
  }

  if (ab === "짝사랑") {
    add += 0.03;      
    mult *= 1.15;    
  }

  return { add, mult };
  
}
const base = clamp(0.10 + (a2b - 60) * 0.008, 0.10, 0.42);
const boost = romanceConfessionBoost(A.id, B.id);
const p = clamp((base + boost.add) * boost.mult, 0.10, 0.75);
candidates.push({ A, B, a2b, p });


  }

  if (!candidates.length) return false;

  shuffle(candidates);
  const picked = candidates.find(c => Math.random() < c.p);
  if (!picked) return false;

  const { A, B, a2b } = picked;
  const b2a = game.getPairAff(B.id, A.id);
  const mean = (a2b + b2a) / 2;

  gameData._confessedPairs = gameData._confessedPairs || {};
  const pairDayKey = `D${gameData.day}|${String(A.id)}->${String(B.id)}`;
  if (gameData._confessedPairs[pairDayKey]) return false;
  gameData._confessedPairs[pairDayKey] = true;

  ui.log(``, true, ["divider"]);
  ui.log(`=== (사건) 고백 ===`, true, ["time"]);
  ui.log(`${A.name}이(가) ${B.name}을(를) 불러 세웠다.`, false, ["romance","crush","rooftop"]);
  ui.log(`“나… 사실 너 좋아해.”`, false, ["romance","crush","rooftop","chat"]);

  let result = "reject";
  if (b2a >= 70) result = "accept";
  else if (b2a >= 50) result = "some";

  const bPartner = game.getPartnerId(B.id);
  if (bPartner && String(bPartner) !== String(A.id)) result = "reject";

  const bCrush = game.getCrushTargetId(B.id);
  if (bCrush && String(bCrush) !== String(A.id)) result = "reject";

  if (result === "accept") {
    const ok = game.canStartCouple(A.id, B.id);

    if (ok.ok) {
      ui.log(`${B.name}은(는) 한참을 망설이다가… 고개를 끄덕였다.`, false, ["romance","success","rooftop"]);
      ui.log(`“응. 나도.”`, false, ["romance","success","rooftop","chat"]);

      gameData.relations = (gameData.relations || []).filter(r =>
        !(String(r.fromId) === String(A.id) && String(r.toId) === String(B.id) && r.type === "짝사랑")
      );
      const hasAB = (gameData.relations || []).some(r => String(r.fromId)===String(A.id) && String(r.toId)===String(B.id) && r.type==="연인");
      const hasBA = (gameData.relations || []).some(r => String(r.fromId)===String(B.id) && String(r.toId)===String(A.id) && r.type==="연인");
      if (!hasAB) gameData.relations.push({ fromId: A.id, toId: B.id, type: "연인" });
      if (!hasBA) gameData.relations.push({ fromId: B.id, toId: A.id, type: "연인" });

      game.setPairAff(A.id, B.id, Math.max(game.getPairAff(A.id, B.id), randi(72, 88)));
      game.setPairAff(B.id, A.id, Math.max(game.getPairAff(B.id, A.id), randi(72, 88)));

      game.applyDelta(A, { stress: -6, mental: +4, affection: +3 });
      game.applyDelta(B, { stress: -4, mental: +3, affection: +3 });

      ui.persist();
      ui.renderAll();
      return true;
    }

    ui.log(`${B.name}은(는) 미소를 지었지만, 아직은 조심스러워 보였다.`, false, ["romance","rooftop"]);
    ui.log(`“…좋아. 근데 우리, 천천히 가자.”`, false, ["romance","rooftop","chat"]);
    result = "some";
  }

  if (result === "some") {
    gameData.relations = (gameData.relations || []).filter(r =>
      !(String(r.fromId) === String(A.id) && String(r.toId) === String(B.id) && r.type === "짝사랑")
    );

    const hasAB = (gameData.relations || []).some(r => String(r.fromId)===String(A.id) && String(r.toId)===String(B.id) && r.type==="썸");
    const hasBA = (gameData.relations || []).some(r => String(r.fromId)===String(B.id) && String(r.toId)===String(A.id) && r.type==="썸");
    if (!hasAB) gameData.relations.push({ fromId: A.id, toId: B.id, type: "썸" });
    if (!hasBA) gameData.relations.push({ fromId: B.id, toId: A.id, type: "썸" });

    game.setPairAff(A.id, B.id, Math.max(game.getPairAff(A.id, B.id), randi(58, 72)));
    game.setPairAff(B.id, A.id, Math.max(game.getPairAff(B.id, A.id), randi(50, 68)));

    ui.log(`${B.name}은(는) 대답 대신, 손끝으로 ${A.name}의 소매를 살짝 잡았다.`, false, ["romance","success","rooftop"]);
    ui.log(`그날 이후, 둘 사이의 공기가 조금 달라졌다. (썸)`, false, ["romance","success","rooftop"]);

    game.applyDelta(A, { stress: -3, mental: +2, affection: +2 });
    game.applyDelta(B, { stress: -2, mental: +1.5, affection: +1.5 });

    ui.persist();
    ui.renderAll();
    return true;
  }

  {
    ui.log(`${B.name}은(는) 말끝을 삼키고, 눈을 피했다.`, false, ["romance","fail","rooftop"]);
    ui.log(`“미안… 지금은, 잘 모르겠어.”`, false, ["romance","fail","rooftop","chat"]);

    game.applyDelta(A, { stress: +7, mental: -4, affection: -1 });
    game.applyDelta(B, { stress: +2, mental: -1 });

    game.addPairAff(A.id, B.id, -randi(4, 10));
    game.addPairAff(B.id, A.id, -randi(0, 4));

    game.setRomanceCooldown(A.id, 2);

    ui.persist();
    ui.renderAll();
    return true;
  }
},


  async playRooftopScene(rooftopPeople) {
  if (!Array.isArray(rooftopPeople) || rooftopPeople.length < 2) return;

  ui.log("", true, ["rooftop"]);

  const pair = shuffle(rooftopPeople).slice(0, 2);
  const ASt = pair[0];
  const BSt = pair[1];

  const picked = game.pickRooftopScene(ASt, BSt);
  const { kind, scene, A, B } = picked;


  const isConfess = (kind === "crush"); 
const sceneBaseTags = ["rooftop", "friend"]; 

const sceneTags = isConfess
  ? ["rooftop", "romance", ...(scene.tags || [])]   
  : [...sceneBaseTags];                           

ui.log(`🌿 [${A} × ${B}] ${scene.title}`, true, sceneTags);

const lines = (scene.lines || []).map(line => String(line).replaceAll("상대", B));
await ui.logSeq(lines, {
  delay: 900,
  sys: false,
  tags: sceneTags,
  slow: true,
});


  const dS = scene.effect?.stressDelta || 0;
  const dM = scene.effect?.mentalDelta || 0;
  rooftopPeople.forEach(st => game.applyDelta(st, { stress: dS, mental: dM }));

  if (scene.aff?.a2b) game.addPairAff(ASt.id, BSt.id, scene.aff.a2b);
  if (scene.aff?.b2a) game.addPairAff(BSt.id, ASt.id, scene.aff.b2a);

  if (kind === "jealousy") {
    await sleep(650);
    ui.log(`…분위기는 더 엉켰다. 오늘은 여기서 끝.`, true, ["rooftop","romance","conflict","fail"]);
    gameData.nightContext.comfortTarget = { name: A, reason: "rooftopJealousy" };

    game.sanitizeAllStats();
    ui.persist();
    ui.renderAll();
    return;
  }

  if (kind === "friend") {
    await sleep(450);
    ui.log(`바람만 불었고, 둘은 그냥 웃고 내려갔다.`, true, ["rooftop","friend","success"]);
    game.sanitizeAllStats();
    ui.persist();
    ui.renderAll();
    return;
  }

  const baseAff = game.getPairAff(ASt.id, BSt.id);
  const baseAff2 = game.getPairAff(BSt.id, ASt.id);
  const meanAff = (baseAff + baseAff2) / 2;

  if (kind === "couple") {
    await sleep(450);
    ui.log(`💞 이미 연인인 둘은, 오늘 조금 더 가까워졌다.`, true, ["rooftop","romance","success"]);
    game.addPairAff(ASt.id, BSt.id, randi(2, 6));
    game.addPairAff(BSt.id, ASt.id, randi(2, 6));
    game.sanitizeAllStats();
    ui.persist();
    ui.renderAll();
    return;
  }

  const dateP = clamp(0.08 + (meanAff / 100) * 0.62, 0.06, 0.70);
const rule = game.canStartCouple(ASt.id, BSt.id);

if (!rule.ok) {
  await sleep(500);

  ui.log(`…${A}와(과) ${B} 사이에 잠깐 정적이 흘렀다.`, true, ["rooftop","romance","fail"]);
  ui.log(game.getRejectLineByReason(rule.reason, rule), false, ["rooftop","romance","fail"]);

  game.addPairAff(ASt.id, BSt.id, randi(0, 2));
  game.addPairAff(BSt.id, ASt.id, randi(-2, 1));

  game.sanitizeAllStats();
  ui.persist();
  ui.renderAll();
  return;
}


  await sleep(650);

  if (Math.random() < dateP) {
    ui.log(`💞 ${A}와(과) ${B}은(는) 결국… 사귀게 되었다!`, true, ["rooftop","romance","success"]);

    const pushCouple = (fromId, toId) => {
      gameData.relations = gameData.relations || [];
      const exists = (gameData.relations || []).some(r =>
        String(r.fromId) === String(fromId) &&
        String(r.toId) === String(toId) &&
        r.type === "연인"
      );
      if (!exists) gameData.relations.push({ fromId, toId, type: "연인" });
    };

    pushCouple(ASt.id, BSt.id);
    pushCouple(BSt.id, ASt.id);

    game.addPairAff(ASt.id, BSt.id, randi(8, 15));
    game.addPairAff(BSt.id, ASt.id, randi(8, 15));
  } else {
    ui.log(`…분위기는 좋았지만, ${A}와(과) ${B}은(는) 애매한 미소만 남겼다.`, true, ["rooftop","romance","fail"]);
    game.addPairAff(ASt.id, BSt.id, randi(1, 4));
    game.addPairAff(BSt.id, ASt.id, randi(-2, 2));
  }

  game.sanitizeAllStats();
  ui.persist();
  ui.renderAll();
},


  /* ---------- Teacher Choice ---------- */
  applyTeacherChoice(n) {
    if (!gameData.pendingTeacherChoice) return;

    ui.removeTeacherChoicePanel();
    gameData.pendingTeacherChoice = false;

    const choices = { 1: "추가학습", 2: "개별면담", 3: "간식타임", 4: "자유놀이" };
    ui.log(`👉 선생님은 [${choices[n]}]을 선택했다.`, true, ["choice"]);

    if (n === 1) {
      ui.log("학생들은 남아서 공부를 조금 더 했다. (학업↑ 스트레스↑)", false);
      gameData.students.forEach((st) => game.applyDelta(st, { study: 6 + st.potential.study * 1.2, stress: +4.0 }));
    } else if (n === 2) {
      const st = pick(gameData.students);
      if (!st) ui.log("대상 학생이 없어 취소됨.", true);
      else {
        ui.log(`${st.name}와(과) 개인 학습을 진행하였다. (성적↑ 멘탈회복)`, false);
        game.applyDelta(st, { study: +12, stress: +5, mental: +5, affection: +3 });
      }
    } else if (n === 3) {
  ui.log("달콤한 간식을 나눠 먹었다. 분위기가 풀어졌다. (집중이 조금 흐트러졌다)", false);

  gameData.students.forEach((st) => {

    game.applyDelta(st, { stress: -7, mental: +3 });

    
    game.studyDecay(
      st,
      4 + st.current.stress * 0.2, 
      "snackBreak"
    );

    game.setStudyEffDebuff(st, 0.90, 1); 
  });
} else if (n === 4) {
  ui.log("다 같이 게임을 하며 웃었다! 머리는 완전히 놀아버렸다.", false);

  const groupSize = gameData.students.length;

  gameData.students.forEach((st) => {
   
    game.applyDelta(st, { stress: -11, mental: +6 });

   
    game.studyDecay(
      st,
      10
      + groupSize * 0.6         
      + (st.persKey === "nerd" ? 4 : 0), 
      "freePlay"
    );

    game.setStudyEffDebuff(st, 0.70, 2); 
  });
}



    game.sanitizeAllStats();

    ui.persist();
    ui.renderAll();

    setTimeout(() => {
    const didRooftop = game.maybeRooftopAfterHomeroom();
    if (didRooftop) return;
    game.goToNight();
    }, 1000);

  },

  /* ---------- Night Talk ---------- */
  findComforter(targetName) {
    const kind = gameData.students.find((s) => s.persKey === "kind" && s.name !== targetName);
    if (kind) return kind;
    const candidates = gameData.students.filter((s) => s.name !== targetName);
    return candidates.length ? pick(candidates) : null;
  },

  pickNightText(st) {
    const pers = game.getPers(st);
    const day = gameData.day ?? 1;

    const usedSet = this.nightUtil.loadNightUsedSet(day);

    if (gameData.nightContext?.comfortTarget) {
      const tName = gameData.nightContext.comfortTarget.name;

      if (st.name === tName) {
        const targetLines = [
          "…나 오늘 좀 조용할게.",
          "괜찮아. 괜찮다고 했어.",
          "그냥… 오늘은 일찍 잘래.",
          "미안… 지금 말하면 울 것 같아.",
          "나 오늘은 답장 느릴 수도 있어…",
          "괜히 마음이 무거워.",
          "오늘은 그냥… 지나가게 두자.",
          "나 잠깐 폰 내려둘게.",
        ];

        const line = this.nightUtil.pickSeededNoRepeat(targetLines, `day:${day}|target:${st.name}`, usedSet);
        this.nightUtil.saveNightUsedSet(day, usedSet);
        return line;
      }

      if (["kind", "calm", "shy"].includes(pers.key)) {
        const line = this.nightUtil.pickSeededNoRepeat(
          CHAT_POOL.comfort,
          `day:${day}|comforter:${st.name}|to:${tName}`,
          usedSet
        );
        this.nightUtil.saveNightUsedSet(day, usedSet);
        return line;
      }
    }

    const mapKey = (k) => {
      if (CHAT_POOL.persona[k]) return k;
      const m = {
        sunny: "social",
        leader: "bold",
        nerd: "logical",
        perfection: "logical",
        romantic: "kind",
        sensitive: "paranoid",
        lazy: "apathetic",
        funny: "impulsive",
        rebell: "impulsive",
        mystery: "calm",
      };
      return m[k] || "calm";
    };

    const poolKey = mapKey(pers.key);
    const pool = CHAT_POOL.persona[poolKey];

    if (pool && pool.length) {
      const line = this.nightUtil.pickSeededNoRepeat(
        pool,
        `day:${day}|persona:${poolKey}|name:${st.name}|orig:${pers.key}`,
        usedSet
      );
      this.nightUtil.saveNightUsedSet(day, usedSet);
      return line;
    }

    const fallback = "오늘은 좀 조용히 마무리하자. 🌙";
    usedSet.add(fallback);
    this.nightUtil.saveNightUsedSet(day, usedSet);
    return fallback;
  },

  /* ---------- Student / Relation ---------- */
  addStudent() {
    const name = $("#inp-name")?.value?.trim();
    const grade = $("#inp-grade")?.value || "1";
    const persKey = document.querySelector('input[name="persPick"]:checked')?.value || PERSONALITIES[0].key;

    const w_study = parseInt($("#stat-study")?.value || "3", 10);
    const w_mental = parseInt($("#stat-mental")?.value || "3", 10);
    const w_dili = parseInt($("#stat-dili")?.value || "3", 10);
    const w_luck = parseInt($("#stat-luck")?.value || "3", 10);

    if (!name) {
      alert("이름을 입력해주세요.");
      return;
    }

    const newStudent = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name,
      grade: String(grade),
      persKey,
      potential: { study: w_study, mental: w_mental, dili: w_dili, luck: w_luck },
      current: {
        study: clamp(w_study * 12, 0, LIMITS.study),
        stress: 0,
        mental: clamp(70 + w_mental * 6, 0, LIMITS.mental),
        affection: 0,
      },
      location: String(grade) === "2" ? "classroom2" : String(grade) === "3" ? "classroom3" : "classroom1",
    };

    gameData.students.push(newStudent);
    game.ensurePairAffForAll();
    game.sanitizeStudentStats(newStudent);

    ui.log(`✅ ${name} 등록 완료 (${grade}학년 / ${ui.persLabel(persKey)})`, true, ["student"]);

    ui.toggleAddModal(false);
    if ($("#inp-name")) $("#inp-name").value = "";

    ui.persist();
    ui.renderAll();
  },

  addRel() {
  const p1 = $("#rel-p1")?.value;
  const p2 = $("#rel-p2")?.value;
  if (!p1 || !p2) return alert("학생을 먼저 추가해줘!");
  if (String(p1) === String(p2)) return alert("자기 자신과는 관계를 맺을 수 없어!");

  const type = document.querySelector('input[name="relType"]:checked')?.value || "친구";

  if (type === "연인") {
    const p1Partner = game.getPartnerId(p1);
    const p2Partner = game.getPartnerId(p2);
    if (p1Partner && String(p1Partner) !== String(p2)) {
      return alert("이미 연인 관계가 있는 학생은 다른 사람과 연인이 될 수 없어! (관계 삭제로 리셋 가능)");
    }
    if (p2Partner && String(p2Partner) !== String(p1)) {
      return alert("이미 연인 관계가 있는 학생은 다른 사람과 연인이 될 수 없어! (관계 삭제로 리셋 가능)");
    }
  }

  if (type === "짝사랑") {
    const p1Crush = game.getCrushTargetId(p1);
    if (p1Crush && String(p1Crush) !== String(p2)) {
      return alert("이미 다른 사람을 짝사랑 중이라, 새로운 짝사랑을 만들 수 없어!");
    }
    const owner = game.getCrushOwnerId(p2);
    if (owner && String(owner) !== String(p1)) {
      return alert("이미 다른 누군가의 짝사랑 대상이라, 제3자의 짝사랑을 받지 않아!");
    }
    if (game.isInCouple(p1)) return alert("연인 관계가 있으면 짝사랑을 새로 만들 수 없어!");
  }
  gameData.relations = (gameData.relations || []).filter(r => {
    const sameDir = String(r.fromId) === String(p1) && String(r.toId) === String(p2);
    const oppDir  = String(r.fromId) === String(p2) && String(r.toId) === String(p1);

    if (type === "짝사랑") {
      return !(sameDir && r.type === "짝사랑");
    }
    return !((sameDir || oppDir) && r.type === type);
  });

  gameData.relations.push({ fromId: p1, toId: p2, type });

  if (type !== "짝사랑") {
    const exists = (gameData.relations || []).some(r =>
      String(r.fromId) === String(p2) && String(r.toId) === String(p1) && r.type === type
    );
    if (!exists) gameData.relations.push({ fromId: p2, toId: p1, type });
  }
  game.seedPairAffByRelation(p1, p2, type);
  ui.persist();
  ui.renderAll();

  const relTabOn = document.querySelector("#tab-relations")?.classList.contains("active");
  if (relTabOn) setTimeout(() => ui.renderRelationsGraphChord(), 0);
},




  exportRoster() {
    const payload = { version: 1, exportedAt: nowISO(), state: gameData };
    io.exportJSON(`맑은하늘_자동저장_day${gameData.day}_${gameData.time}.json`, payload);
    ui.log("✅ 저장 완료", true, ["system"]);
  },

  async importRoster() {
    try {
      const obj = await io.importJSONFile();
      const st = obj?.state;
      if (!st || !Array.isArray(st.students) || !Array.isArray(st.timeline)) {
        alert("불러오기 실패: state 형식이 올바르지 않습니다.");
        return;
      }
      gameData = st;
      game.sanitizeAllStats();
      ui.log("✅ 불러오기 완료", true, ["system"]);
      ui.persist();
      ui.renderAll();
    } catch (err) {
      alert(String(err?.message || err));
    }
  },

  nextDay() {
    return game.next();
  },

  next() {
    if (gameData.students.length === 0) {
      alert("학생을 먼저 등록하세요.");
      return;
    }

    if (gameData.phase === "end") {
        
      ui.log("🎞️ 이미 엔딩입니다. (초기화하거나 불러오기를 사용하세요)", true, ["system"]);
      return;
    }

    if (gameData.phase === "study") {
      if (gameData.time === "homeroom") return game.runHomeroom();
            if (gameData.time === "night") {
        const pm = document.querySelector("#phone-modal");
        const isOpen = pm && !pm.classList.contains("hidden");

       
        if (isOpen) {
          ui.log("📱 단톡이 진행 중입니다. (뒤로가기/닫힘으로 취침)", true, ["system"]);
          return;
        }

        ui.closePhoneAndSleep();
        return;
      }


      if (!["morning", "lunch", "afternoon"].includes(gameData.time)) gameData.time = "morning";

      game.runMorning();
      game.runLunch();
      game.runAfternoon();
      return game.runHomeroom();
    }
  },
};

/* ===============================
   5) Boot
================================ */
document.addEventListener("DOMContentLoaded", () => {
  ui.boot();
  window.ui = ui;
  window.game = game;
  window.io = io;
});
