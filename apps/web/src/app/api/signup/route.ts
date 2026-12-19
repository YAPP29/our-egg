import { createClient } from "@supabase/supabase-js";

// 회원가입: 아이디와 비밀번호만 받는다.
// Supabase Auth는 이메일이 필요해서, 아이디를 내부용 주소로 바꿔 서버에서 계정을 만든다.
// 이메일은 보내지 않는다.
export async function POST(request: Request) {
  const { username, password } = (await request.json().catch(() => ({}))) as {
    username?: string;
    password?: string;
  };
  const name = (username ?? "").trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(name)) {
    return Response.json({ error: "아이디는 영문, 숫자, 밑줄 3~20자로 써 주세요." }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return Response.json({ error: "비밀번호는 6자 이상으로 써 주세요." }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return Response.json({ error: "서버 설정이 비어 있어요." }, { status: 500 });

  const admin = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await admin.auth.admin.createUser({
    email: `${name}@our-egg.local`,
    password,
    email_confirm: true,
  });
  if (error || !data.user) {
    const taken = error?.message.toLowerCase().includes("already");
    return Response.json(
      { error: taken ? "이미 있는 아이디예요." : "가입하지 못했어요. 다시 눌러 주세요." },
      { status: taken ? 409 : 500 },
    );
  }
  await admin.from("profiles").insert({ id: data.user.id, username: name });
  return Response.json({ ok: true });
}
