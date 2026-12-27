"use client";

// 01 로그인: 아이디·비밀번호 한 가지. 세션(JWT)은 브라우저에 유지된다.
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { emailOf, supabase } from "@/lib/supabase";
import { DemoButton } from "@/components/demo-button";
import { ErrorText, Field, PrimaryButton, Screen } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^[a-z0-9_]{3,20}$/i.test(username)) return setError("아이디는 영문, 숫자, 밑줄 3~20자로 써 주세요.");
    if (password.length < 6) return setError("비밀번호는 6자 이상으로 써 주세요.");
    setBusy(true);
    const email = emailOf(username);
    if (mode === "signup") {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setBusy(false);
        return setError(body?.error ?? "가입하지 못했어요. 다시 눌러 주세요.");
      }
    }
    {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setBusy(false);
        return setError("아이디나 비밀번호가 맞지 않아요.");
      }
    }
    router.replace(next);
  }

  return (
    <Screen>
      <p className="mt-5 text-center text-[12px] font-bold text-navy">CHRISTMAS 2026</p>
      <div className="relative left-1/2 mt-5 h-[232px] w-[350px] -translate-x-1/2" aria-hidden>
        <div className="absolute left-[139px] top-0 h-[137px] w-[106px] overflow-hidden">
          <img src="/design/egg-star.webp" alt="" className="absolute -left-[21px] top-0 h-full w-[137px] max-w-none" />
        </div>
        <img src="/design/egg-snow.webp" alt="" className="absolute left-[67px] top-[68px] h-[137px] w-[137px]" />
        <img src="/design/egg-santa.webp" alt="" className="absolute left-[184px] top-[84px] h-[137px] w-[137px] rotate-[8.5deg]" />
      </div>
      <div className="flex flex-col gap-3 text-center">
        <h1 className="text-[24px] font-bold">2026년의 나를 기록해 볼까요?</h1>
        <p className="text-[16px] leading-6 text-sub">
          친구들과 함께 한 해를 돌아보고
          <br />
          12월 24일에 알을 깨요.
        </p>
      </div>
      <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
        <Field label="아이디" hideLabel placeholder="아이디를 입력해 주세요" className="h-[60px] rounded-2xl px-5" value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" autoComplete="username" />
        <Field label="비밀번호" hideLabel placeholder="비밀번호를 입력해 주세요" className="h-[60px] rounded-2xl px-5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
        <ErrorText>{error}</ErrorText>
        <PrimaryButton className="mt-3" disabled={busy}>{busy ? "잠시만요" : mode === "login" ? "로그인" : "회원가입"}</PrimaryButton>
      </form>
      <button type="button" className="py-3 text-[16px] font-medium text-sub" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
        {mode === "login" ? <>처음이에요? 회원가입</> : <>이미 가입했어요. 로그인</>}
      </button>
      <DemoButton />
    </Screen>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
