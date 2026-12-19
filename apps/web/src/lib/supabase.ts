import { createClient } from "@supabase/supabase-js";

// 값이 없을 때도 빌드는 되게 자리 표시 값을 둔다. 실제 값은 .env.local에 넣는다.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost:54321";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "anon";

export const supabase = createClient(url, key);

// 화면에는 아이디만 보이고, Supabase Auth에는 이 꼴의 이메일로 가입시킨다.
export const emailOf = (username: string) =>
  `${username.trim().toLowerCase()}@our-egg.local`;

// 서버 액션(투표, 콕, 기록, 알, 리캡)이 누구의 요청인지 알 수 있게 접근 토큰을 쿠키로도 실어 보낸다.
// 세션은 브라우저 저장소에 있어서 서버에서는 보이지 않기 때문이다.
function setTokenCookie(token: string | null) {
  document.cookie = token
    ? `egg_token=${token}; path=/; max-age=3600; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`
    : "egg_token=; path=/; max-age=0";
}

if (typeof window !== "undefined") {
  // 첫 화면에서 서버 액션이 먼저 나갈 수 있어서, 저장된 세션을 바로 읽어 쿠키부터 채운다.
  try {
    const key = Object.keys(localStorage).find((k) => /^sb-.*-auth-token$/.test(k));
    const saved = key ? (JSON.parse(localStorage.getItem(key) ?? "null") as { access_token?: string } | null) : null;
    if (saved?.access_token) setTokenCookie(saved.access_token);
  } catch {
    // 저장소를 못 읽으면 아래 이벤트가 채운다.
  }
  supabase.auth.onAuthStateChange((_event, session) => setTokenCookie(session?.access_token ?? null));
}
