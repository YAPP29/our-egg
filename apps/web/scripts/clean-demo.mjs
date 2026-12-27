// 체험 모임과 손님 계정을 지운다. 더미 친구 공용 계정(bot_)은 남긴다.
// 실행: apps/web에서 `node scripts/clean-demo.mjs` (지우기 전에 개수만 보려면 `--dry`)
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split("\n").filter((l) => l.includes("=")).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, "")];
  }),
);
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const dry = process.argv.includes("--dry");

const { data: groups } = await admin.from("groups").select("id, code").like("code", "try%");
const { data: guests } = await admin.from("profiles").select("id, username").like("username", "guest\\_%");
console.log(`체험 모임 ${groups?.length ?? 0}개, 손님 계정 ${guests?.length ?? 0}개`);
if (dry) process.exit(0);

// 모임을 지우면 모임원, 답, 투표, 콕도 같이 지워진다
for (const g of groups ?? []) await admin.from("groups").delete().eq("id", g.id);
for (const u of guests ?? []) await admin.auth.admin.deleteUser(u.id);
console.log("지웠어요. 더미 친구 계정은 남겼어요.");
process.exit(0);
