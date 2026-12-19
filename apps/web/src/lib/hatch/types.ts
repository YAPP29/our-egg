// 8가지 유형과 유형 판정 규칙.
// 판정은 AI 없이 답에 나온 낱말로 점수를 매긴다. 같은 답이면 언제나 같은 유형이 나와야
// 시연과 공유 카드가 흔들리지 않기 때문이다. AI는 판정된 유형을 설명하는 인사이트 문장에만 쓴다.

import type { DayAnswer, MemberId } from "./model";

export type TypeId =
  | "recovery"
  | "people"
  | "routine"
  | "romantic"
  | "growth"
  | "free"
  | "homebody"
  | "explorer";

export interface PersonalityType {
  id: TypeId;
  name: string;
  /** 한 줄 설명 */
  tagline: string;
  /** 점수를 매기는 낱말. 답의 세 칸 어디에 나와도 1점씩. */
  keywords: string[];
}

// 순서가 동점일 때의 우선순위다.
export const TYPES: PersonalityType[] = [
  {
    id: "recovery",
    name: "회복 전문가형",
    tagline: "넘어져도 다시 일어나는 사람",
    keywords: ["힘들", "아팠", "아프", "버텼", "버티", "다시", "회복", "나았", "극복", "괜찮아", "견뎠"],
  },
  {
    id: "people",
    name: "관계 부자형",
    tagline: "사람으로 제일 풍성한 사람",
    keywords: ["친구", "가족", "엄마", "아빠", "동료", "사람", "덕분", "같이", "함께", "연락"],
  },
  {
    id: "routine",
    name: "루틴 마스터형",
    tagline: "꾸준함으로 버틴 사람",
    keywords: ["매일", "꾸준", "루틴", "습관", "운동", "아침", "일찍", "계속", "기록"],
  },
  {
    id: "romantic",
    name: "낭만 수집가형",
    tagline: "추억을 제일 많이 모은 사람",
    keywords: ["추억", "사진", "공연", "콘서트", "노을", "바다", "순간", "편지", "선물"],
  },
  {
    id: "growth",
    name: "성장 드라이버형",
    tagline: "한 해 동안 제일 많이 큰 사람",
    keywords: ["이직", "취업", "취준", "공부", "성장", "배웠", "배우", "면접", "합격", "자격증", "커리어", "프로젝트"],
  },
  {
    id: "free",
    name: "자유 영혼형",
    tagline: "계획 없이도 즐거운 사람",
    keywords: ["즉흥", "갑자기", "그냥", "마음대로", "훌쩍", "자유", "계획 없이"],
  },
  {
    id: "homebody",
    name: "집콕 장인형",
    tagline: "집에서 제일 행복한 사람",
    keywords: ["집", "혼자", "넷플릭스", "요리", "게임", "이불", "방", "쉬었"],
  },
  {
    id: "explorer",
    name: "탐험가형",
    tagline: "새로운 걸 제일 많이 해 본 사람",
    keywords: ["처음", "새로운", "도전", "여행", "해외", "낯선", "시작"],
  },
];

export function getType(id: TypeId): PersonalityType {
  const t = TYPES.find((x) => x.id === id);
  if (!t) throw new Error(`unknown type: ${id}`);
  return t;
}

export type TypeScores = Record<TypeId, number>;

function emptyScores(): TypeScores {
  return { recovery: 0, people: 0, routine: 0, romantic: 0, growth: 0, free: 0, homebody: 0, explorer: 0 };
}

function countHits(text: string, keyword: string): number {
  if (!keyword) return 0;
  let n = 0;
  let i = text.indexOf(keyword);
  while (i !== -1) {
    n += 1;
    i = text.indexOf(keyword, i + keyword.length);
  }
  return n;
}

export function scoreAnswers(answers: DayAnswer[]): TypeScores {
  const scores = emptyScores();
  for (const a of answers) {
    const text = `${a.happened} ${a.reflect} ${a.carryOn}`;
    for (const t of TYPES) {
      for (const k of t.keywords) scores[t.id] += countHits(text, k);
    }
    // 사진을 올린 날은 추억을 남긴 날로 본다.
    if (a.photoUrl) scores.romantic += 1;
  }
  return scores;
}

/** 점수가 가장 높은 유형. 동점이면 TYPES 순서가 앞선 쪽, 전부 0이면 성장 드라이버형. */
export function pickType(scores: TypeScores): TypeId {
  let best: TypeId = "growth";
  let bestScore = 0;
  for (const t of TYPES) {
    if (scores[t.id] > bestScore) {
      best = t.id;
      bestScore = scores[t.id];
    }
  }
  return best;
}

/** 내 유형: 내 답만으로 판정한다. */
export function judgeMemberType(memberId: MemberId, answers: DayAnswer[]): TypeId {
  return pickType(scoreAnswers(answers.filter((a) => a.memberId === memberId)));
}

/** 모임 유형: 모임원 전체의 답을 합쳐 판정한다. */
export function judgeGroupType(answers: DayAnswer[]): TypeId {
  return pickType(scoreAnswers(answers));
}
