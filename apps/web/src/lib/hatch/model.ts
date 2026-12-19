// 화면과 서버가 같이 쓰는 기본 타입.
// ① 담당의 실제 DB가 들어오면 이 모양에 맞춰 붙인다.

export type MemberId = string;

export interface Member {
  id: MemberId;
  nickname: string;
}

/** 방장이 회고를 시작할 때 셋 중 하나가 랜덤으로 정해진다. */
export type EggVariant = "tomato" | "pine" | "butter";

export interface Group {
  id: string;
  name: string;
  ownerId: MemberId;
  eggVariant: EggVariant;
  members: Member[];
  /** 방장이 회고를 시작한 날 (YYYY-MM-DD). DAY 1. */
  startedOn: string;
}

/** 한 주제를 세 번에 나눠 묻는다: 있었던 일 → 반성할 점 → 이어갈 점. */
export interface DayAnswer {
  memberId: MemberId;
  day: number;
  happened: string;
  reflect: string;
  carryOn: string;
  photoUrl?: string;
  /** 받은 토닥 수 */
  pats: number;
}

export interface DayVote {
  day: number;
  voterId: MemberId;
  targetId: MemberId;
}

export interface DayTopic {
  day: number;
  title: string;
  question: string;
}
