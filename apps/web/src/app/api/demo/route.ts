import { randomBytes, randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEMO_BOTS, DEMO_GUEST_DAYS, DEMO_VOTES } from "@/data/demo-seed";
import { DEMO_CODE_PREFIX, GUEST_PREFIX } from "@/lib/demo";

// 체험 모임 만들기: 손님 계정 하나와, 더미 친구 3명이 5일치 답을 써 둔 모임을 만든다.
// 손님은 DAY 5에서 시작해 마지막 날만 직접 쓰고 알 깨기까지 가 본다.

// 같은 곳에서 연달아 만들지 못하게 한다. 서버 메모리라 인스턴스가 바뀌면 초기화된다.
const WINDOW_MS = 60_000;
const LIMIT = 3;
const hits = new Map<string, number[]>();

function allowed(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) return false;
  hits.set(ip, [...recent, now]);
  return true;
}

const emailOf = (username: string) => `${username}@our-egg.local`;
const random = (bytes: number) => randomBytes(bytes).toString("hex");

/** 더미 친구 공용 계정. 있으면 다시 쓰고 없으면 만든다. 로그인할 수 없게 비밀번호는 버린다. */
async function botId(admin: SupabaseClient, username: string): Promise<string> {
  const find = async () =>
    (await admin.from("profiles").select("id").eq("username", username).maybeSingle<{ id: string }>()).data?.id;
  const existing = await find();
  if (existing) return existing;
  const { data, error } = await admin.auth.admin.createUser({
    email: emailOf(username),
    password: random(24),
    email_confirm: true,
  });
  if (error || !data.user) {
    // 동시에 두 요청이 만들면 한쪽은 '이미 있음'으로 실패한다. 그때는 만들어진 것을 다시 찾는다.
    const again = await find();
    if (again) return again;
    throw new Error(`더미 친구 계정을 만들지 못했어요 (${error?.message ?? "알 수 없는 오류"})`);
  }
  const { error: profileError } = await admin.from("profiles").insert({ id: data.user.id, username });
  if (profileError) {
    const again = await find();
    if (again) return again;
    throw new Error(`더미 친구 프로필을 만들지 못했어요 (${profileError.message})`);
  }
  return data.user.id;
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return Response.json({ error: "서버 설정이 비어 있어요." }, { status: 500 });

  const ip = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!allowed(ip)) {
    return Response.json({ error: "방금 여러 번 만들었어요. 1분 뒤에 다시 눌러 주세요." }, { status: 429 });
  }

  const admin = createClient(url, key, { auth: { persistSession: false } });
  let guestId: string | null = null;
  let groupId: string | null = null;
  try {
    const username = `${GUEST_PREFIX}${random(5)}`;
    const password = random(12);
    const guest = await admin.auth.admin.createUser({ email: emailOf(username), password, email_confirm: true });
    if (guest.error || !guest.data.user) throw new Error(`손님 계정을 만들지 못했어요 (${guest.error?.message})`);
    guestId = guest.data.user.id;
    const must = async (step: string, run: PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await run;
      if (error) throw new Error(`${step}에서 실패했어요 (${error.message})`);
    };
    await must("손님 프로필", admin.from("profiles").insert({ id: guestId, username }));

    const bots = await Promise.all(DEMO_BOTS.map((b) => botId(admin, b.username)));
    const ids = [guestId, ...bots];
    const nicknames = ["나", ...DEMO_BOTS.map((b) => b.nickname)];

    const code = `${DEMO_CODE_PREFIX}${random(3)}`;
    groupId = randomUUID();
    await must(
      "모임",
      admin.from("groups").insert({
        id: groupId,
        code,
        name: "체험 모임",
        host_id: bots[0],
        started_at: new Date().toISOString(),
        egg_kind: 1 + Math.floor(Math.random() * 3),
        day_offset: 4, // DAY 5에서 시작한다
      }),
    );
    // 들어온 순서가 화면의 순서라서 시각을 조금씩 다르게 넣는다
    const base = Date.now();
    await must(
      "모임원",
      admin.from("members").insert(
        ids.map((user_id, i) => ({
          group_id: groupId,
          user_id,
          nickname: nicknames[i],
          joined_at: new Date(base + i * 1000).toISOString(),
        })),
      ),
    );

    const answers = [
      ...DEMO_BOTS.flatMap((b, i) =>
        b.days.flatMap((steps, d) =>
          steps.map((body, s) => ({ group_id: groupId, user_id: bots[i], day: d + 1, step: s + 1, body })),
        ),
      ),
      ...DEMO_GUEST_DAYS.flatMap((steps, d) =>
        steps.map((body, s) => ({ group_id: groupId, user_id: guestId, day: d + 1, step: s + 1, body })),
      ),
    ];
    await must("답", admin.from("answers").insert(answers));

    const votes = Object.entries(DEMO_VOTES).flatMap(([day, pairs]) =>
      pairs.map(([voter, target]) => ({ group_id: groupId, day: Number(day), voter_id: ids[voter], target_id: ids[target] })),
    );
    await must("투표", admin.from("votes").insert(votes));

    return Response.json({ username, password, code });
  } catch (error) {
    // 반쯤 만들어진 모임과 계정을 남기지 않는다. 모임을 지우면 모임원, 답, 투표도 같이 지워진다.
    if (groupId) await admin.from("groups").delete().eq("id", groupId);
    if (guestId) await admin.auth.admin.deleteUser(guestId);
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    console.error("체험 모임 만들기 실패", message);
    return Response.json({ error: `체험 모임을 만들지 못했어요. 다시 눌러 주세요. (${message})` }, { status: 500 });
  }
}
