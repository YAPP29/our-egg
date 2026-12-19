import "server-only";
import { cookies } from "next/headers";
import type { PushSubscription } from "web-push";
import { LAST_DAY, TOPICS } from "@/data/questions";
import { previewAnswer, remainingPokes, tallyVotes, voteLock } from "./daily-rules";
import { seed } from "./seed";

/** DAY 5 다음은 12월 24일, 알을 깨는 날이다. */
const HATCH_DAY = LAST_DAY + 1;

// ponytail: 서버 메모리에만 저장한다. 재시작하거나 Vercel 인스턴스가 바뀌면 사라진다.
// Supabase를 붙일 때는 daily-api.ts의 함수 안쪽을 DB 호출로 바꾸고 이 파일과 seed.ts를 지운다.

export type Member = { id: string; name: string };
export type Answer = {
  memberId: string;
  day: number;
  /** 있었던 일, 반성할 점, 이어갈 점 */
  steps: [string, string, string];
  photo: string | null;
};
type Vote = { day: number; voterId: string; targetId: string };
type Poke = { day: number; fromId: string; toId: string };
export type Db = {
  day: number;
  members: Member[];
  answers: Answer[];
  votes: Vote[];
  pokes: Poke[];
  subscriptions: { memberId: string; subscription: PushSubscription }[];
};

const globalStore = globalThis as typeof globalThis & { eggDb?: Db };
const db = (globalStore.eggDb ??= seed());

/** 로그인이 붙기 전까지 쓰는 임시 신원. JWT가 올라오면 이 함수만 바꾼다. */
export async function getMe(): Promise<Member> {
  const id = (await cookies()).get("demo_member")?.value;
  return db.members.find((m) => m.id === id) ?? db.members[0];
}

const answerOf = (memberId: string, day: number) =>
  db.answers.find((a) => a.memberId === memberId && a.day === day);

const voteOf = (voterId: string, day: number) =>
  db.votes.find((v) => v.voterId === voterId && v.day === day);

/** 시연 도구가 보여 줄 지금 상태 */
export async function getDemo() {
  return { day: db.day, hatched: db.day >= HATCH_DAY, me: await getMe(), members: db.members };
}

function resultOf(day: number) {
  const targets = db.votes.filter((v) => v.day === day).map((v) => v.targetId);
  const bars = tallyVotes(targets, db.members.map((m) => m.id)).map((t) => ({
    ...t,
    name: db.members.find((m) => m.id === t.memberId)!.name,
  }));
  if (targets.length === 0) return null;
  const top = answerOf(bars[0].memberId, day);
  return {
    bars,
    voted: targets.length,
    total: db.members.length,
    winners: bars.filter((b) => b.count === bars[0].count).map((b) => b.name),
    topAnswer: top ? { text: top.steps[0], photo: top.photo } : null,
    friendPhotos: db.answers.flatMap((a) =>
      a.day === day && a.photo && a.memberId !== bars[0].memberId
        ? [{ name: db.members.find((m) => m.id === a.memberId)!.name, photo: a.photo }]
        : [],
    ),
  };
}
export type VoteResult = NonNullable<ReturnType<typeof resultOf>>;

export async function getVote(day: number) {
  const me = await getMe();
  const lock = lockOf(me.id, day);
  const candidates = lock
    ? []
    : db.members
        .filter((m) => m.id !== me.id)
        .map((m) => {
          const answer = answerOf(m.id, day);
          return {
            ...m,
            preview: answer ? previewAnswer(answer.steps[0]) : null,
            pokesLeft: pokesLeft(me.id, m.id),
          };
        });
  return { lock, candidates, voted: !!voteOf(me.id, day) };
}
export type VoteState = Awaited<ReturnType<typeof getVote>>;

const lockOf = (memberId: string, day: number) =>
  voteLock(day !== db.day, db.members.length, !!answerOf(memberId, day));

export async function castVote(day: number, targetId: string): Promise<string | null> {
  const me = await getMe();
  if (lockOf(me.id, day)) return "오늘 회고를 먼저 써야 투표할 수 있어요.";
  if (targetId === me.id || !db.members.some((m) => m.id === targetId))
    return "친구 한 명을 골라 주세요.";
  if (!voteOf(me.id, day)) db.votes.push({ day, voterId: me.id, targetId });
  return null;
}

/** 오늘 결과는 답을 쓰고 투표까지 해야 열린다. 지난 날은 답만 썼으면 열린다. */
export async function getResult(day: number): Promise<VoteResult | null> {
  const me = await getMe();
  if (day > db.day || !answerOf(me.id, day)) return null;
  if (day === db.day && !voteOf(me.id, day)) return null;
  return resultOf(day);
}

export async function getRecords() {
  const me = await getMe();
  const days = Array.from({ length: Math.min(db.day, LAST_DAY) }, (_, i) => i + 1).reverse();
  return {
    me,
    hatched: db.day >= HATCH_DAY,
    days: await Promise.all(
      days.map(async (day) => {
        const mine = answerOf(me.id, day);
        return {
          day,
          topic: TOPICS[day],
          preview: mine ? previewAnswer(mine.steps[0]) : null,
          photo: mine?.photo ?? null,
          answered: db.answers.filter((a) => a.day === day).length,
          total: db.members.length,
          winners: (await getResult(day))?.winners ?? [],
        };
      }),
    ),
  };
}

export async function getRecord(day: number) {
  if (!Number.isInteger(day) || day < 1 || day > Math.min(db.day, LAST_DAY)) return null;
  const me = await getMe();
  const mine = answerOf(me.id, day) ?? null;
  return {
    day,
    topic: TOPICS[day],
    mine,
    // 내 답이 없으면 친구의 글과 사진은 서버에서 빼고 내려준다.
    friends: db.members
      .filter((m) => m.id !== me.id)
      .map((m) => {
        const answer = answerOf(m.id, day);
        return {
          ...m,
          answered: !!answer,
          hasPhoto: !!answer?.photo,
          answer: mine && answer ? answer : null,
        };
      }),
    result: await getResult(day),
  };
}

export type Records = Awaited<ReturnType<typeof getRecords>>;
export type DayRecord = NonNullable<Awaited<ReturnType<typeof getRecord>>>;

const pokesLeft = (fromId: string, toId: string) =>
  remainingPokes(
    db.pokes.filter((p) => p.day === db.day && p.fromId === fromId && p.toId === toId).length,
  );

export async function addPoke(toId: string) {
  const me = await getMe();
  if (toId === me.id || !db.members.some((m) => m.id === toId))
    return { error: "우리 모임 친구만 콕 찌를 수 있어요.", left: 0 };
  if (db.day >= HATCH_DAY || answerOf(toId, db.day))
    return { error: "이미 오늘 회고를 썼어요.", left: pokesLeft(me.id, toId) };
  if (pokesLeft(me.id, toId) === 0) return { error: "오늘은 다 찔렀어요.", left: 0 };
  db.pokes.push({ day: db.day, fromId: me.id, toId });
  return { error: null, left: pokesLeft(me.id, toId), from: me.name };
}

/** 홈 배지. 오늘 회고를 쓰면 저절로 사라진다. */
export async function getMyPokes() {
  const me = await getMe();
  if (answerOf(me.id, db.day)) return { count: 0, names: [] };
  const mine = db.pokes.filter((p) => p.day === db.day && p.toId === me.id);
  const names = db.members.filter((m) => mine.some((p) => p.fromId === m.id)).map((m) => m.name);
  return { count: mine.length, names };
}

export async function addSubscription(subscription: PushSubscription) {
  const me = await getMe();
  await removeSubscription(subscription.endpoint);
  db.subscriptions.push({ memberId: me.id, subscription });
}

export async function removeSubscription(endpoint: string) {
  db.subscriptions = db.subscriptions.filter((s) => s.subscription.endpoint !== endpoint);
}

export async function getSubscriptions(memberId: string) {
  return db.subscriptions.filter((s) => s.memberId === memberId).map((s) => s.subscription);
}

/** 시연용 날짜 넘기기. */
export async function setDay(to: "next" | "hatch" | "reset") {
  if (to === "reset") Object.assign(db, seed());
  else db.day = to === "hatch" ? HATCH_DAY : Math.min(db.day + 1, HATCH_DAY);
}

/** ③ 부화·리캡·커뮤니티가 읽는 전체 상태. 내 답이 없으면 친구 답을 가리는 규칙은 화면 쪽에서 지킨다. */
export async function getSnapshot() {
  const me = await getMe();
  return {
    me,
    day: db.day,
    hatched: db.day >= HATCH_DAY,
    members: db.members,
    answers: db.answers,
    votes: db.votes,
  };
}
