"use client";

import { useState } from "react";
import { getDemo, setDemoDay, setDemoMember } from "@/lib/daily-api";

type Demo = Awaited<ReturnType<typeof getDemo>>;

/** 시연용 숨은 버튼. 화면 오른쪽 아래 빈 구석을 누르면 열린다. */
export function DemoPanel({ onChange }: { onChange: () => void }) {
  const [demo, setDemo] = useState<Demo | null>(null);

  async function run(action: () => Promise<void>) {
    await action();
    setDemo(await getDemo());
    onChange();
  }

  if (!demo)
    return (
      <button
        aria-label="시연 도구 열기"
        onClick={async () => setDemo(await getDemo())}
        className="fixed bottom-0 right-0 h-11 w-11 opacity-0 focus-visible:opacity-100"
      >
        ⏩
      </button>
    );

  const button = "rounded-lg border-2 border-neutral-900 px-3 py-1.5 text-[13px] font-bold";
  return (
    <aside aria-label="시연 도구" className="fixed inset-x-0 bottom-0 mx-auto flex max-w-[420px] flex-col gap-3 rounded-t-2xl border-2 border-neutral-900 bg-white p-4 text-neutral-900">
      <div className="flex items-center justify-between text-[13px] font-bold">
        시연 도구 · {demo.hatched ? "12/24 부화 시간" : `DAY ${demo.day}`}
        <button onClick={() => setDemo(null)} className="px-2 py-1 underline">닫기</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button disabled={demo.hatched} onClick={() => run(() => setDemoDay("next"))} className={`${button} disabled:opacity-40`}>다음 날로</button>
        <button disabled={demo.hatched} onClick={() => run(() => setDemoDay("hatch"))} className={`${button} disabled:opacity-40`}>부화 시간으로</button>
        <button onClick={() => run(() => setDemoDay("reset"))} className={button}>처음으로</button>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="보는 사람">
        {demo.members.map((m) => (
          <button
            key={m.id}
            aria-pressed={m.id === demo.me.id}
            onClick={() => run(() => setDemoMember(m.id))}
            className="rounded-full border-2 border-neutral-300 px-3 py-1 text-[13px] aria-pressed:border-neutral-900 aria-pressed:bg-neutral-900 aria-pressed:text-white"
          >
            {m.name}
          </button>
        ))}
      </div>
    </aside>
  );
}
