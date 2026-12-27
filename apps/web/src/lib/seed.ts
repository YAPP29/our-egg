import type { Answer, Db } from "./store";

// 시연용 가짜 데이터. 공용 테이블이 올라오면 지운다.

const photo = (hue: number) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="hsl(${hue},55%,78%)"/><stop offset="1" stop-color="hsl(${hue + 30},45%,55%)"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="430" cy="170" r="70" fill="#fff" opacity=".7"/><path d="M0 460 190 270 330 410 430 320 600 480V600H0Z" fill="#fff" opacity=".45"/></svg>`,
  ).toString("base64")}`;

const steps: Record<string, [string, string, string][]> = {
  seoyeon: [
    ["첫 회사에 붙은 날, 엄마랑 통화하다 같이 울었다.", "기쁜 소식을 늦게 전한 친구가 있다.", "좋은 일은 바로 나누기."],
    ["봄에 이사를 두 번 했다. 짐을 싸다가 주저앉았다.", "도와 달라는 말을 못 했다.", "힘들면 바로 말하기."],
    ["러닝을 시작한 것. 가을에 10km를 완주했다.", "비 오는 날마다 핑계를 댔다.", "겨울에도 주 2회 뛰기."],
    ["퇴근길마다 전화 받아 준 언니.", "받기만 하고 묻지 않았다.", "먼저 안부 묻기."],
    ["내년에도 이렇게 매일 한 줄씩 남겨 줘.", "미루지 말기.", "같이 알 키우기."],
  ],
  jieun: [
    ["면접을 일곱 번 보고 마지막에 붙었다. 그날 혼자 치킨을 두 마리 시켜 먹었다.", "떨어질 때마다 나를 너무 몰아세웠다.", "나한테도 친구한테 하듯 말하기."],
    ["고양이가 아파서 한 달 내내 병원을 다녔다. 지금은 건강하다.", "작은 신호를 놓쳤다.", "매달 건강 기록 남기기."],
    ["야근 많던 팀을 떠나기로 한 것. 말하기까지 석 달이나 걸렸지만 후회는 없다.", "혼자 너무 오래 끙끙댔다.", "고민은 한 달만 하기."],
    ["새벽에도 답장해 준 민수.", "고맙다는 말을 미뤘다.", "바로 고맙다고 하기."],
    ["천천히 가도 괜찮아.", "남과 비교하지 말기.", "일기 계속 쓰기."],
  ],
  minsu: [
    ["만든 앱에 첫 사용자가 생겼다.", "축하를 제대로 못 즐겼다.", "작은 성공도 챙기기."],
    ["발목을 다쳐서 여름을 통째로 집에서 보냈다. 책만 서른 권 읽었다.", "준비운동을 안 했다.", "스트레칭 10분."],
    ["동생한테 먼저 사과한 것.", "말을 세게 했다.", "화나면 하루 뒤에 말하기."],
    ["밥 먹었냐고 매일 물어봐 준 할머니.", "자주 못 찾아뵀다.", "한 달에 한 번 가기."],
    ["벌여 놓은 일부터 끝내자.", "마감 전날 밤새우지 말기.", "일주일 먼저 끝내기."],
  ],
  haneul: [
    ["밴드 공연을 처음 했다.", "가사를 틀렸다.", "한 번 더 무대에 서기."],
    ["교환학생 첫 달, 말이 안 통해서 외로웠다.", "먼저 다가가지 못했다.", "인사부터 하기."],
  ],
  doyun: [
    ["드디어 전역했다.", "아무 계획 없이 한 달을 보냈다.", "하루에 하나씩 해 보기."],
    ["아르바이트를 세 개 하던 시절.", "잠을 너무 줄였다.", "하나만 제대로 하기."],
  ],
};

const photos: Record<string, Record<number, string>> = {
  seoyeon: { 2: photo(190), 3: photo(30) },
  jieun: { 1: photo(45), 3: photo(15), 5: photo(260) },
  minsu: { 2: photo(120), 3: photo(330), 4: photo(10) },
  haneul: { 2: photo(280) },
  doyun: {},
};

export function seed(): Db {
  const members = [
    { id: "seoyeon", name: "서연" },
    { id: "jieun", name: "지은" },
    { id: "minsu", name: "민수" },
    { id: "haneul", name: "하늘" },
    { id: "doyun", name: "도윤" },
  ];
  const answers: Answer[] = Object.entries(steps).flatMap(([memberId, days]) =>
    days.map((s, i) => ({
      memberId,
      day: i + 1,
      steps: s,
      pats: 0,
      photo: photos[memberId][i + 1] ?? null,
    })),
  );
  const vote = (day: number, pairs: [string, string][]) =>
    pairs.map(([voterId, targetId]) => ({ day, voterId, targetId }));
  return {
    day: 3,
    members,
    answers,
    votes: [
      ...vote(1, [["seoyeon", "jieun"], ["jieun", "minsu"], ["minsu", "jieun"], ["haneul", "jieun"], ["doyun", "minsu"]]),
      ...vote(2, [["seoyeon", "minsu"], ["jieun", "minsu"], ["minsu", "doyun"], ["haneul", "minsu"], ["doyun", "haneul"]]),
      ...vote(3, [["jieun", "seoyeon"], ["minsu", "jieun"]]),
      ...vote(4, [["jieun", "minsu"], ["minsu", "seoyeon"]]),
      ...vote(5, [["jieun", "minsu"], ["minsu", "jieun"]]),
    ],
    pokes: [],
    subscriptions: [],
  };
}
