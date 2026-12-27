import "server-only";
import { cookies, headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import type { PushSubscription } from "web-push";
import { LAST_DAY, TOPICS } from "@/data/questions";
import { previewAnswer, remainingPokes, tallyVotes, voteLock } from "./daily-rules";

/** DAY 5 다음은 12월 24일, 알을 깨는 날이다. */
const HATCH_DAY = LAST_DAY + 1;

// 실제 DB(Supabase)를 읽고 쓴다. 요청마다 로그인한 사람과 모임을 확인하고 그 모임의 상태를 읽어 온다.
// 누구인지는 브라우저가 실어 보낸 egg_token 쿠키로, 어느 모임인지는 요청을 보낸 화면 주소(/g/<코드>/…)로 안다.

export type Member = { id: string; name: string };
export type Answer = {
  memberId: string;
  day: number;
  /** 있었던 일, 반성할 점, 이어갈 점 */
  steps: [string, string, string];
  photo: string | null;
  /** 받은 토닥 수 */
  pats: number;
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

type GroupRow = { id: string; code: string; name: string; host_id: string; started_at: string | null; egg_kind: number | null; day_offset: number };

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("서버 설정이 비어 있어요");
  return createClient(url, key, { auth: { persistSession: false } });
}

/** 며칠째인지. 시작한 날이 DAY 1이고, 시연용 날짜 넘기기(day_offset)를 더한다. */
function dayOf(group: GroupRow): number {
  if (!group.started_at) return 1;
  const passed = Math.floor((Date.now() - new Date(group.started_at).getTime()) / 86_400_000);
  return Math.max(1, Math.min(HATCH_DAY, passed + 1 + group.day_offset));
}

/** 로그인한 사람과 그 사람이 보고 있는 모임의 상태를 DB에서 읽는다. 모임원이 아니면 거절한다. */
async function load() {
  const jar = await cookies();
  const token = jar.get("egg_token")?.value;
  if (!token) throw new Error("로그인이 필요해요");
  const referer = (await headers()).get("referer") ?? "";
  const code = /\/g\/([A-Za-z0-9_-]+)/.exec(referer)?.[1] ?? jar.get("egg_group")?.value;
  if (!code) throw new Error("모임을 알 수 없어요");

  const sb = admin();
  const { data: auth } = await sb.auth.getUser(token);
  if (!auth.user) throw new Error("로그인이 필요해요");
  const { data: group } = await sb.from("groups").select("*").eq("code", code).maybeSingle<GroupRow>();
  if (!group) throw new Error("없는 모임이에요");

  const [m, a, v, p] = await Promise.all([
    sb.from("members").select("user_id, nickname").eq("group_id", group.id).order("joined_at"),
    sb.from("answers").select("user_id, day, step, body, photo_path, pats(count)").eq("group_id", group.id),
    sb.from("votes").select("day, voter_id, target_id").eq("group_id", group.id),
    sb.from("pokes").select("day, from_id, to_id").eq("group_id", group.id),
  ]);
  const members: Member[] = (m.data ?? []).map((r) => ({ id: r.user_id, name: r.nickname }));
  const me = members.find((x) => x.id === auth.user.id);
  if (!me) throw new Error("모임원이 아니에요");

  // 3단계를 모두 쓴 날만 '답한 날'이다 (① 화면과 같은 기준)
  const byKey = new Map<string, { steps: (string | undefined)[]; photo: string | null; pats: number }>();
  for (const r of a.data ?? []) {
    const key = `${r.user_id}:${r.day}`;
    const item = byKey.get(key) ?? { steps: [], photo: null, pats: 0 };
    item.steps[r.step - 1] = r.body;
    item.photo = item.photo ?? r.photo_path;
    item.pats += r.pats[0]?.count ?? 0;
    byKey.set(key, item);
  }
  const answers: Answer[] = [];
  for (const [key, item] of byKey) {
    const [memberId, day] = key.split(":");
    if (item.steps[0] && item.steps[1] && item.steps[2])
      answers.push({ memberId, day: Number(day), steps: [item.steps[0], item.steps[1], item.steps[2]], photo: item.photo, pats: item.pats });
  }

  const db: Db = {
    day: dayOf(group),
    members,
    answers,
    votes: (v.data ?? []).map((r) => ({ day: r.day, voterId: r.voter_id, targetId: r.target_id })),
    pokes: (p.data ?? []).map((r) => ({ day: r.day, fromId: r.from_id, toId: r.to_id })),
    subscriptions: [],
  };
  return { db, me, group, sb };
}

export async function getMe(): Promise<Member> {
  return (await load()).me;
}

const answerOf = (db: Db, memberId: string, day: number) =>
  db.answers.find((a) => a.memberId === memberId && a.day === day);

const voteOf = (db: Db, voterId: string, day: number) =>
  db.votes.find((v) => v.voterId === voterId && v.day === day);

/** 시연 도구가 보여 줄 지금 상태 */
export async function getDemo() {
  const { db, me } = await load();
  return { day: db.day, hatched: db.day >= HATCH_DAY, me, members: db.members };
}

function resultOf(db: Db, day: number) {
  const targets = db.votes.filter((v) => v.day === day).map((v) => v.targetId);
  const bars = tallyVotes(targets, db.members.map((m) => m.id)).map((t) => ({
    ...t,
    name: db.members.find((m) => m.id === t.memberId)!.name,
  }));
  if (targets.length === 0) return null;
  const top = answerOf(db, bars[0].memberId, day);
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

const lockOf = (db: Db, memberId: string, day: number) =>
  voteLock(day !== db.day, db.members.length, !!answerOf(db, memberId, day));

const pokesLeft = (db: Db, fromId: string, toId: string) =>
  remainingPokes(
    db.pokes.filter((p) => p.day === db.day && p.fromId === fromId && p.toId === toId).length,
  );

function voteState(db: Db, me: Member, day: number) {
  const lock = lockOf(db, me.id, day);
  const candidates = lock
    ? []
    : db.members
        .filter((m) => m.id !== me.id)
        .map((m) => {
          const answer = answerOf(db, m.id, day);
          return {
            ...m,
            preview: answer ? previewAnswer(answer.steps[0]) : null,
            pokesLeft: pokesLeft(db, me.id, m.id),
          };
        });
  return { lock, candidates, voted: !!voteOf(db, me.id, day) };
}

export async function getVote(day: number) {
  const { db, me } = await load();
  return voteState(db, me, day);
}
export type VoteState = Awaited<ReturnType<typeof getVote>>;

export async function castVote(day: number, targetId: string): Promise<string | null> {
  const { db, me, group, sb } = await load();
  if (lockOf(db, me.id, day)) return "오늘 회고를 먼저 써야 투표할 수 있어요.";
  if (targetId === me.id || !db.members.some((m) => m.id === targetId))
    return "친구 한 명을 골라 주세요.";
  if (!voteOf(db, me.id, day)) {
    const { error } = await sb.from("votes").insert({ group_id: group.id, day, voter_id: me.id, target_id: targetId });
    // 같은 사람이 동시에 두 번 누르면 두 번째는 기본 키에 걸린다. 이미 투표한 것이니 성공으로 본다.
    if (error && error.code !== "23505") return "투표하지 못했어요. 다시 눌러 주세요.";
  }
  return null;
}

/** 오늘 결과는 답을 쓰고 투표까지 해야 열린다. 지난 날은 답만 썼으면 열린다. */
function resultFor(db: Db, me: Member, day: number): VoteResult | null {
  if (day > db.day || !answerOf(db, me.id, day)) return null;
  if (day === db.day && !voteOf(db, me.id, day)) return null;
  return resultOf(db, day);
}

export async function getResult(day: number): Promise<VoteResult | null> {
  const { db, me } = await load();
  return resultFor(db, me, day);
}

export async function getRecords() {
  const { db, me } = await load();
  const days = Array.from({ length: Math.min(db.day, LAST_DAY) }, (_, i) => i + 1).reverse();
  return {
    me,
    hatched: db.day >= HATCH_DAY,
    days: days.map((day) => {
      const mine = answerOf(db, me.id, day);
      return {
        day,
        topic: TOPICS[day],
        preview: mine ? previewAnswer(mine.steps[0]) : null,
        photo: mine?.photo ?? null,
        answered: db.answers.filter((a) => a.day === day).length,
        total: db.members.length,
        winners: resultFor(db, me, day)?.winners ?? [],
      };
    }),
  };
}

export async function getRecord(day: number) {
  const { db, me } = await load();
  if (!Number.isInteger(day) || day < 1 || day > Math.min(db.day, LAST_DAY)) return null;
  const mine = answerOf(db, me.id, day) ?? null;
  return {
    day,
    topic: TOPICS[day],
    mine,
    // 내 답이 없으면 친구의 글과 사진은 서버에서 빼고 내려준다.
    friends: db.members
      .filter((m) => m.id !== me.id)
      .map((m) => {
        const answer = answerOf(db, m.id, day);
        return {
          ...m,
          answered: !!answer,
          hasPhoto: !!answer?.photo,
          answer: mine && answer ? answer : null,
        };
      }),
    result: resultFor(db, me, day),
  };
}

export type Records = Awaited<ReturnType<typeof getRecords>>;
export type DayRecord = NonNullable<Awaited<ReturnType<typeof getRecord>>>;

export async function addPoke(toId: string) {
  const { db, me, group, sb } = await load();
  if (toId === me.id || !db.members.some((m) => m.id === toId))
    return { error: "우리 모임 친구만 콕 찌를 수 있어요.", left: 0 };
  if (db.day >= HATCH_DAY || answerOf(db, toId, db.day))
    return { error: "이미 오늘 회고를 썼어요.", left: pokesLeft(db, me.id, toId) };
  if (pokesLeft(db, me.id, toId) === 0) return { error: "오늘은 다 찔렀어요.", left: 0 };
  const { error } = await sb.from("pokes").insert({ group_id: group.id, day: db.day, from_id: me.id, to_id: toId });
  if (error) return { error: "콕 찌르지 못했어요. 다시 눌러 주세요.", left: pokesLeft(db, me.id, toId) };
  db.pokes.push({ day: db.day, fromId: me.id, toId });
  return { error: null, left: pokesLeft(db, me.id, toId), from: me.name };
}

/** 홈 배지. 오늘 회고를 쓰면 저절로 사라진다. */
export async function getMyPokes() {
  const { db, me } = await load();
  if (answerOf(db, me.id, db.day)) return { count: 0, names: [] };
  const mine = db.pokes.filter((p) => p.day === db.day && p.toId === me.id);
  const names = db.members.filter((m) => mine.some((p) => p.fromId === m.id)).map((m) => m.name);
  return { count: mine.length, names };
}

export async function addSubscription(subscription: PushSubscription) {
  const { me, sb } = await load();
  await sb.from("push_subscriptions").upsert({ endpoint: subscription.endpoint, user_id: me.id, subscription });
}

export async function removeSubscription(endpoint: string) {
  await admin().from("push_subscriptions").delete().eq("endpoint", endpoint);
}

export async function getSubscriptions(memberId: string) {
  const { data } = await admin().from("push_subscriptions").select("subscription").eq("user_id", memberId);
  return (data ?? []).map((r) => r.subscription as PushSubscription);
}

/** 시연용 날짜 넘기기. 모임의 day_offset을 바꾼다. reset은 실제 날짜로 되돌린다. */
export async function setDay(to: "next" | "hatch" | "reset") {
  const { db, group, sb } = await load();
  const base = db.day - group.day_offset; // 날짜 넘기기 없이 계산한 오늘
  const target = to === "reset" ? base : to === "hatch" ? HATCH_DAY : Math.min(db.day + 1, HATCH_DAY);
  await sb.from("groups").update({ day_offset: Math.max(0, target - base) }).eq("id", group.id);
}

/** ③ 부화·리캡·커뮤니티가 읽는 전체 상태. 내 답이 없으면 친구 답을 가리는 규칙은 화면 쪽에서 지킨다. */
export async function getSnapshot() {
  const { db, me, group } = await load();
  return {
    me,
    day: db.day,
    hatched: db.day >= HATCH_DAY,
    members: db.members,
    answers: db.answers,
    votes: db.votes,
    group: { id: group.id, name: group.name, hostId: group.host_id, eggKind: group.egg_kind, startedAt: group.started_at },
  };
}
