"use client";

import { markOnboarded } from "./onboarding";
import { emailOf, supabase } from "./supabase";

/** 체험 모임을 만들고 손님으로 로그인한다. 성공하면 갈 주소를, 실패하면 보여 줄 문구를 돌려준다. */
export async function startDemo(): Promise<{ href: string } | { error: string }> {
  try {
    const res = await fetch("/api/demo", { method: "POST" });
    const body = (await res.json().catch(() => null)) as
      | { username?: string; password?: string; code?: string; error?: string }
      | null;
    if (!res.ok || !body?.username || !body.password || !body.code) {
      return { error: body?.error ?? "체험 모임을 만들지 못했어요. 다시 눌러 주세요." };
    }
    const { error } = await supabase.auth.signInWithPassword({ email: emailOf(body.username), password: body.password });
    if (error) return { error: "체험 모임은 만들었는데 들어가지 못했어요. 다시 눌러 주세요." };
    markOnboarded();
    return { href: `/g/${body.code}` };
  } catch {
    return { error: "체험 모임을 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요." };
  }
}
