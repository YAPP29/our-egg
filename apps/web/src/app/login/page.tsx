"use client";

// 01 로그인: 아이디·비밀번호 한 가지. 세션(JWT)은 브라우저에 유지된다.
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { emailOf, supabase } from "@/lib/supabase";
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
      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        <div className="h-28 w-24 rounded-[50%] bg-neutral-200" aria-hidden />
        <p className="text-[12px] font-semibold tracking-widest text-neutral-500">CHRISTMAS 2026</p>
        <h1 className="text-[26px] font-extrabold">우리들의 알</h1>
        <p className="text-[14px] leading-relaxed text-neutral-600">
          친구들과 함께 한 해를 돌아보고
          <br />
          이브 자정에 알을 깨요.
        </p>
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
        <Field label="아이디" value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" autoComplete="username" />
        <Field label="비밀번호" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
        <ErrorText>{error}</ErrorText>
        <PrimaryButton disabled={busy}>{busy ? "잠시만요" : mode === "login" ? "로그인" : "회원가입"}</PrimaryButton>
      </form>
      <button type="button" className="text-[13px] text-neutral-600" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
        {mode === "login" ? <>처음이에요? <u className="font-bold">회원가입</u></> : <>이미 가입했어요. <u className="font-bold">로그인</u></>}
      </button>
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
