"use client";

// 체험 모임으로 들어가는 버튼. 온보딩 마지막 장과 로그인 화면에서 같이 쓴다.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startDemo } from "@/lib/demo-client";
import { ErrorText } from "./ui";

export function DemoButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    const result = await startDemo();
    if ("error" in result) {
      setError(result.error);
      setBusy(false);
      return;
    }
    router.replace(result.href);
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={start}
        disabled={busy}
        className={`h-12 w-full rounded-xl text-[16px] font-bold text-brand disabled:opacity-60 ${className}`}
      >
        {busy ? "체험 모임을 준비하고 있어요" : "먼저 체험해 보기"}
      </button>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
