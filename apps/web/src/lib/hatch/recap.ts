// 리캡(14~17 화면) 계산 규칙. 화면과 서버(인사이트 API)가 같은 함수를 쓴다.
// 모두 순수 함수다. 같은 답이면 언제나 같은 리캡이 나와야 공유 카드가 흔들리지 않는다.

import type { DayAnswer, DayVote, Group, Member, MemberId } from "./model";
import { judgeGroupType, judgeMemberType, type TypeId } from "./types";

// ---------- 가장 많이 나온 말 ----------

// 조사를 떼야 "공부를"과 "공부"가 같은 말로 잡힌다. 긴 것부터 떼야 "으로"가 "로"보다 먼저 맞는다.
const PARTICLES = [
  "으로",
  "에서",
  "까지",
  "한테",
  "에게",
  "부터",
  "이랑",
  "처럼",
  "들이",
  "들을",
  "들은",
  "만",
  "은",
  "는",
  "이",
  "가",
  "을",
  "를",
  "에",
  "의",
  "도",
  "로",
  "과",
  "와",
  "들",
];

// 동사·형용사 활용형은 키워드로 보여 주기 어색해서 뺀다.
// 관형형(배운, 다친, 힘든)과 "~해", "~하"로 끝나는 말도 같은 이유로 뺀다.
const VERB_ENDINGS = [
  "요", "다", "고", "서", "기", "게", "면", "지", "던", "데", "까", "죠", "네", "며", "니", "자", "걸", "어", "아",
  "운", "든", "린", "친", "킨", "된", "는", "하", "해", "히", "져", "라", "내",
];

// 한 글자 낱말(집, 몸, 힘)은 조사가 붙어 있었을 때만 낱말로 본다. 원래 한 글자인 "더", "잘"은 뜻이 약하다.
const SHORT_OK_PARTICLES = new Set(["을", "를", "이", "가", "에", "도", "으로", "로"]);

const STOPWORDS = new Set([
  "너무",
  "진짜",
  "그냥",
  "많이",
  "정말",
  "아주",
  "조금",
  "결국",
  "그래도",
  "처음으로",
  "이제",
  "한동안",
  "아무것",
  "아무",
  "모든",
  "내년엔",
  "내년",
  "올해",
  "하나씩",
  "자주",
  "먼저",
  "바로",
  "계속",
  "다시",
  "같이",
  "매일",
  "주말마다",
  "누군가",
  "나답게",
  "말을",
  "말",
  "나를",
  "나도",
  "없이",
  "일찍",
  "것",
  "것들",
  "수",
  "때",
  "날",
  "더",
  // 체험 모임이 미리 넣어 둔 답에 붙는 "(예시)" 표시
  "예시",
]);

/** 답 하나에서 키워드 후보 낱말을 뽑는다. */
export function extractWords(text: string): string[] {
  const words: string[] = [];
  for (const raw of text.split(/[\s.,!?·~…"'()\[\]]+/)) {
    if (!raw) continue;
    if (STOPWORDS.has(raw)) continue;
    let w = raw;
    let stripped = false;
    for (const p of PARTICLES) {
      const rest = w.length - p.length;
      if (w.endsWith(p) && (rest >= 2 || (rest === 1 && SHORT_OK_PARTICLES.has(p)))) {
        w = w.slice(0, -p.length);
        stripped = true;
        break;
      }
    }
    if (w.length < 2 && !(w.length === 1 && stripped)) continue;
    if (/[0-9a-zA-Z]/.test(w)) continue;
    if (STOPWORDS.has(w)) continue;
    if (VERB_ENDINGS.some((e) => w.endsWith(e))) continue;
    words.push(w);
  }
  return words;
}

export interface WordCount {
  word: string;
  count: number;
}

/** 답 전체에서 가장 많이 나온 말. 동점이면 먼저 나온 말이 앞선다. */
export function topWords(answers: DayAnswer[], limit = 3): WordCount[] {
  const counts = new Map<string, number>();
  const sorted = [...answers].sort((x, y) => x.day - y.day);
  for (const a of sorted) {
    for (const w of extractWords(`${a.happened} ${a.reflect} ${a.carryOn}`)) {
      counts.set(w, (counts.get(w) ?? 0) + 1);
    }
  }
  // Map은 처음 넣은 순서를 지키고 sort는 안정 정렬이라 동점이면 먼저 나온 말이 앞선다.
  return [...counts.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((x, y) => y.count - x.count)
    .slice(0, limit);
}

/**
 * 모임의 공통 고민: 여러 사람이 같이 쓴 말을 앞세운다.
 * 한 사람이 같은 말을 여러 번 쓴 것보다 여럿이 한 번씩 쓴 게 '공통'에 가깝다.
 * 같은 사람 수면 전체 횟수, 그것도 같으면 먼저 나온 말이 앞선다.
 */
export function sharedWords(answers: DayAnswer[], limit = 3): WordCount[] {
  const byWord = new Map<string, { members: Set<MemberId>; count: number }>();
  for (const a of [...answers].sort((x, y) => x.day - y.day)) {
    for (const w of extractWords(`${a.happened} ${a.reflect} ${a.carryOn}`)) {
      const e = byWord.get(w) ?? { members: new Set<MemberId>(), count: 0 };
      e.members.add(a.memberId);
      e.count += 1;
      byWord.set(w, e);
    }
  }
  return [...byWord.entries()]
    .sort((x, y) => y[1].members.size - x[1].members.size || y[1].count - x[1].count)
    .slice(0, limit)
    .map(([word, e]) => ({ word, count: e.count }));
}

// ---------- 내 답 모아 보기 ----------

export function answersOf(memberId: MemberId, answers: DayAnswer[]): DayAnswer[] {
  return answers.filter((a) => a.memberId === memberId).sort((x, y) => x.day - y.day);
}

export interface DayPhoto {
  day: number;
  photoUrl: string | null;
}

/** DAY 1부터 days까지 칸을 만들고, 사진을 올린 날만 채운다. */
export function photoGrid(memberId: MemberId, answers: DayAnswer[], days = 5): DayPhoto[] {
  const mine = answersOf(memberId, answers);
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    return { day, photoUrl: mine.find((a) => a.day === day)?.photoUrl ?? null };
  });
}

/** 토닥을 가장 많이 받은 답. 동점이면 앞선 DAY, 토닥이 하나도 없으면 null. */
export function mostPatted(answers: DayAnswer[]): DayAnswer | null {
  let best: DayAnswer | null = null;
  for (const a of [...answers].sort((x, y) => x.day - y.day)) {
    if (a.pats > 0 && (!best || a.pats > best.pats)) best = a;
  }
  return best;
}

export interface CarryOn {
  day: number;
  text: string;
}

/** 내가 꼽은 이어갈 점. 빈 칸은 뺀다. */
export function carryOns(memberId: MemberId, answers: DayAnswer[]): CarryOn[] {
  return answersOf(memberId, answers)
    .filter((a) => a.carryOn.trim() !== "")
    .map((a) => ({ day: a.day, text: a.carryOn.trim() }));
}

// ---------- 다사다난왕 ----------

export function tallyVotes(votes: DayVote[]): Map<MemberId, number> {
  const counts = new Map<MemberId, number>();
  for (const v of votes) counts.set(v.targetId, (counts.get(v.targetId) ?? 0) + 1);
  return counts;
}

export interface BusiestMember {
  member: Member;
  votes: number;
}

/** 올해의 다사다난왕: 투표를 가장 많이 받은 사람. 동점이면 모임원 순서가 앞선 사람, 투표가 없으면 null. */
export function busiestMember(group: Group, votes: DayVote[]): BusiestMember | null {
  const counts = tallyVotes(votes);
  let best: BusiestMember | null = null;
  for (const m of group.members) {
    const n = counts.get(m.id) ?? 0;
    if (n > 0 && (!best || n > best.votes)) best = { member: m, votes: n };
  }
  return best;
}

// ---------- 유형 ----------

export interface MemberType {
  member: Member;
  typeId: TypeId;
  /** 답이 하나도 없으면 유형을 보여 주지 않는다. */
  answered: boolean;
}

export function memberTypes(group: Group, answers: DayAnswer[]): MemberType[] {
  return group.members.map((member) => ({
    member,
    typeId: judgeMemberType(member.id, answers),
    answered: answers.some((a) => a.memberId === member.id),
  }));
}

// ---------- 한데 모은 리캡 ----------

export interface MemberRecap {
  memberId: MemberId;
  answerCount: number;
  topWords: WordCount[];
  photos: DayPhoto[];
  mostPatted: DayAnswer | null;
  carryOns: CarryOn[];
  typeId: TypeId;
}

export function buildMemberRecap(memberId: MemberId, answers: DayAnswer[], days = 5): MemberRecap {
  const mine = answersOf(memberId, answers);
  return {
    memberId,
    answerCount: mine.length,
    topWords: topWords(mine),
    photos: photoGrid(memberId, answers, days),
    mostPatted: mostPatted(mine),
    carryOns: carryOns(memberId, answers),
    typeId: judgeMemberType(memberId, answers),
  };
}

export interface GroupRecap {
  answerCount: number;
  topWords: WordCount[];
  busiest: BusiestMember | null;
  /** 다사다난왕이 올린 사진들 */
  busiestPhotos: string[];
  mostPatted: DayAnswer | null;
  memberTypes: MemberType[];
  typeId: TypeId;
}

export function buildGroupRecap(group: Group, answers: DayAnswer[], votes: DayVote[]): GroupRecap {
  const ours = answers.filter((a) => group.members.some((m) => m.id === a.memberId));
  const busiest = busiestMember(group, votes);
  return {
    answerCount: ours.length,
    topWords: sharedWords(ours),
    busiest,
    busiestPhotos: busiest
      ? answersOf(busiest.member.id, ours).flatMap((a) => (a.photoUrl ? [a.photoUrl] : []))
      : [],
    mostPatted: mostPatted(ours),
    memberTypes: memberTypes(group, ours),
    typeId: judgeGroupType(ours),
  };
}

/** 인사이트 API에 보낼 내 답 요약. 답 원문 전체 대신 리캡에 나온 것만 보낸다. */
export function summarizeForInsight(recap: MemberRecap): string {
  const lines: string[] = [];
  if (recap.topWords.length) lines.push(`자주 쓴 말: ${recap.topWords.map((w) => w.word).join(", ")}`);
  if (recap.mostPatted) lines.push(`친구들이 가장 많이 토닥인 답: ${recap.mostPatted.happened}`);
  if (recap.carryOns.length) lines.push(`이어갈 점: ${recap.carryOns.map((c) => c.text).join(" / ")}`);
  return lines.join("\n");
}

// ---------- 리캡 공유 (17) ----------

/** 5장 전부 보여 줄지, 유형 장만 보여 줄지. */
export type ShareScope = "all" | "type";

export interface RecapShare {
  memberId: MemberId;
  scope: ShareScope;
}

/**
 * 친구 리캡은 내가 먼저 공유해야 열린다. 친구도 공유를 해 둔 상태여야 한다.
 * 보여 주는 것만큼 볼 수 있게 해서, 아무것도 내놓지 않고 구경만 하는 걸 막는다.
 */
export function canViewFriendRecap(shares: RecapShare[], viewerId: MemberId, friendId: MemberId): boolean {
  if (viewerId === friendId) return true;
  const mine = shares.some((s) => s.memberId === viewerId);
  const theirs = shares.some((s) => s.memberId === friendId);
  return mine && theirs;
}

/** 친구가 정한 공유 범위에 따라 키워드까지 보여 줄지. 유형 장만 공유했으면 유형만 보인다. */
export function friendShowsKeywords(shares: RecapShare[], friendId: MemberId): boolean {
  return shares.find((s) => s.memberId === friendId)?.scope === "all";
}

/** 내 공유 상태를 바꾼다. 같은 사람이 다시 공유하면 범위만 바뀐다. */
export function upsertShare(shares: RecapShare[], share: RecapShare): RecapShare[] {
  return [...shares.filter((s) => s.memberId !== share.memberId), share];
}
