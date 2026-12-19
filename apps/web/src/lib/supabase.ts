import { createClient } from "@supabase/supabase-js";

// 값이 없을 때도 빌드는 되게 자리 표시 값을 둔다. 실제 값은 .env.local에 넣는다.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost:54321";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "anon";

export const supabase = createClient(url, key);

// 화면에는 아이디만 보이고, Supabase Auth에는 이 꼴의 이메일로 가입시킨다.
export const emailOf = (username: string) =>
  `${username.trim().toLowerCase()}@our-egg.local`;
