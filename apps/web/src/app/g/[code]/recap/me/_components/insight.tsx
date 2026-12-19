"use client";

// 15 내 유형 장의 콕콕 인사이트. 불러오는 동안에는 유형별 대비 문장을 먼저 보여 주고,
// 답이 오면 바꿔 끼운다. 실패하면 대비 문장을 그대로 둔다.
import { useEffect, useState } from "react";
import type { TypeId } from "@/lib/hatch";

type Phase = "loading" | "done";

export function Insight({ typeId, summary, fallback }: { typeId: TypeId; summary: string; fallback: string }) {
  const [text, setText] = useState(fallback);
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/insight", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ typeId, summary }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? (r.json() as Promise<unknown>) : null))
      .then((data) => {
        if (data && typeof data === "object" && "text" in data && typeof data.text === "string" && data.text) {
          setText(data.text);
        }
        setPhase("done");
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setPhase("done");
      });
    return () => ctrl.abort();
  }, [typeId, summary]);

  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft" aria-busy={phase === "loading"}>
      <p className="flex items-center gap-2 text-[16px] font-bold text-brand">
        콕콕 인사이트
        {phase === "loading" && <span className="animate-pulse text-[12px] font-medium text-sub">불러오는 중…</span>}
      </p>
      <p className="mt-2 text-[16px] leading-relaxed break-keep">{text}</p>
    </div>
  );
}
