// 테스트 전용 가짜 데이터. 화면은 store.ts의 시연 데이터를 쓴다.
// 시연용 데이터. ① 담당의 로그인·모임·답변 저장이 붙기 전까지 ③ 화면은 이 데이터로 돈다.
// 내용은 기획 와이어프레임의 예시 문구로 만든 가짜 데이터다.

import type { DayAnswer, DayTopic, DayVote, Group } from "./model";

export const DEMO_ME = "m-me";

export const DEMO_GROUP: Group = {
  id: "g-demo",
  name: "크리스마스 솔로 모임",
  ownerId: DEMO_ME,
  eggVariant: "tomato",
  startedOn: "2026-12-19",
  members: [
    { id: DEMO_ME, nickname: "한태영" },
    { id: "m-jiwoo", nickname: "김지우" },
    { id: "m-haneul", nickname: "이하늘" },
    { id: "m-seojun", nickname: "박서준" },
  ],
};

export const DEMO_TOPICS: DayTopic[] = [
  { day: 1, title: "한 단어", question: "올해를 한 단어로 말하면?" },
  { day: 2, title: "힘들었던 일", question: "올해 가장 힘들었던 일은 무엇이었나요?" },
  { day: 3, title: "뿌듯한 순간", question: "올해 가장 뿌듯했던 순간은?" },
  { day: 4, title: "버티게 한 사람", question: "올해 나를 버티게 해 준 사람은?" },
  { day: 5, title: "내년의 나", question: "내년의 나에게 하고 싶은 말은?" },
];

const a = (
  memberId: string,
  day: number,
  happened: string,
  reflect: string,
  carryOn: string,
  pats: number,
  photoUrl?: string,
): DayAnswer => ({ memberId, day, happened, reflect, carryOn, pats, photoUrl });

export const DEMO_ANSWERS: DayAnswer[] = [
  a(DEMO_ME, 1, "이직. 1년 내내 이직 준비만 했어요.", "공부를 너무 늦게 시작했어요.", "배운 걸 내년 커리어에 써먹기", 3, "/demo/photo-1.svg"),
  a(DEMO_ME, 2, "이직 준비하면서 서류만 서른 번 떨어지고 면접도 많이 떨어졌어요.", "혼자 끙끙대지 말고 물어볼걸.", "면접에서 배운 것들 정리해 두기", 6, "/demo/photo-2.svg"),
  a(DEMO_ME, 3, "결국 합격! 새 회사에서 첫 프로젝트를 맡았어요.", "조급해하지 않아도 됐어요.", "성장하는 속도를 즐기기", 5, "/demo/photo-3.svg"),
  a(DEMO_ME, 4, "주말마다 같이 공부해 준 스터디 친구들.", "고맙다는 말을 못 했어요.", "자격증 스터디 계속하기", 4, "/demo/photo-4.svg"),
  a(DEMO_ME, 5, "내년엔 덜 불안하게 일하자.", "너무 나를 몰아붙였어요.", "하나씩 배우면서 크기", 2),

  a("m-jiwoo", 1, "회복. 다친 몸을 다시 일으킨 해.", "무리했던 게 문제였어요.", "아프면 바로 쉬기", 4),
  a("m-jiwoo", 2, "7월에 교통사고를 당해서 진짜 아팠고 너무 힘들었고 슬펐어요. 그래도 다 나았다!", "몸이 보내는 신호를 무시했어요.", "다시 걷는 연습 이어 가기", 9, "/demo/photo-5.svg"),
  a("m-jiwoo", 3, "재활 끝나고 처음으로 5km를 다시 뛰었어요.", "포기하고 싶던 날이 많았어요.", "힘들어도 버티는 힘을 믿기", 6, "/demo/photo-6.svg"),
  a("m-jiwoo", 4, "병원에 매일 와 준 엄마.", "짜증을 많이 냈어요.", "가족한테 더 자주 연락하기", 5),
  a("m-jiwoo", 5, "넘어져도 괜찮아, 다시 일어나면 돼.", "조급했어요.", "천천히 회복하기", 3),

  a("m-haneul", 1, "이사. 혼자 서울에 왔어요.", "준비 없이 와서 힘들었어요.", "집을 더 아늑하게 꾸미기", 2),
  a("m-haneul", 2, "혼자 이사하고 적응하느라 반년이 그냥 지나갔어요.", "외롭다고 말을 못 했어요.", "힘들 때 친구한테 먼저 연락하기", 5),
  a("m-haneul", 3, "혼자 차린 집밥을 처음으로 맛있게 먹은 날.", "너무 혼자 버텼어요.", "요리 계속 배우기", 3, "/demo/photo-7.svg"),
  a("m-haneul", 4, "매일 밤 통화해 준 고향 친구.", "연락을 미뤘어요.", "다시 자주 만나기", 4),
  a("m-haneul", 5, "버텼으니까 이제 즐기자.", "걱정이 많았어요.", "괜찮아, 다시 시작하면 돼", 2),

  a("m-seojun", 1, "퇴사. 그리고 쉼.", "너무 오래 참았어요.", "다시 나답게 일하기", 2),
  a("m-seojun", 2, "번아웃으로 회사를 그만두고 한동안 아무것도 못 했어요.", "힘든 걸 너무 늦게 알아챘어요.", "회복하는 시간을 아끼지 않기", 7),
  a("m-seojun", 3, "처음으로 혼자 해외여행을 다녀왔어요.", "더 일찍 떠날걸.", "새로운 곳 계속 가 보기", 4, "/demo/photo-8.svg"),
  a("m-seojun", 4, "아무 말 없이 밥 사 준 동료.", "고맙다는 말을 늦게 했어요.", "나도 누군가를 버티게 해 주기", 3),
];

/** DAY별 '가장 다사다난했을 것 같은 사람' 투표. */
export const DEMO_VOTES: DayVote[] = [
  { day: 2, voterId: DEMO_ME, targetId: "m-jiwoo" },
  { day: 2, voterId: "m-haneul", targetId: "m-jiwoo" },
  { day: 2, voterId: "m-seojun", targetId: "m-jiwoo" },
  { day: 2, voterId: "m-jiwoo", targetId: DEMO_ME },
  { day: 3, voterId: DEMO_ME, targetId: "m-seojun" },
  { day: 3, voterId: "m-jiwoo", targetId: "m-seojun" },
  { day: 3, voterId: "m-haneul", targetId: "m-jiwoo" },
  { day: 4, voterId: DEMO_ME, targetId: "m-jiwoo" },
  { day: 4, voterId: "m-seojun", targetId: "m-haneul" },
];
