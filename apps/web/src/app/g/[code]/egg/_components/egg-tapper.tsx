"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SEASON_DAYS, TAPS_TO_HATCH, tapEgg, type EggVariant } from "@/lib/hatch";
import { useHatched, writeHatched } from "@/lib/hatch-state";
import { Screen } from "@/components/ui";
import { EggArt } from "./egg-art";

export function EggTapper({
  code,
  variant,
  cracks,
  hatchDay,
}: {
  code: string;
  variant: EggVariant;
  cracks: number;
  /** 서버 시연 시계 기준으로 부화 시간이 됐는지 */
  hatchDay: boolean;
}) {
  const router = useRouter();
  const hatched = useHatched();
  const hatchHref = `/g/${code}/hatch`;
  const [taps, setTaps] = useState(0);
  // 이 화면에서 방금 깬 건지, 들어올 때 이미 깨져 있던 건지 구분한다.
  const [brokeHere, setBrokeHere] = useState(false);

  useEffect(() => {
    if (hatched && !brokeHere) router.replace(hatchHref);
  }, [hatched, brokeHere, router, hatchHref]);

  const state = tapEgg(taps, hatchDay);

  useEffect(() => {
    if (!state.hatched) return;
    const t = setTimeout(() => router.push(hatchHref), 1100);
    return () => clearTimeout(t);
  }, [state.hatched, router, hatchHref]);

  function onTap() {
    if (!hatchDay || state.hatched) return;
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(30);
    const next = taps + 1;
    setTaps(next);
    if (tapEgg(next, true).hatched) {
      setBrokeHere(true);
      writeHatched(true);
    }
  }

  if (hatched === null || (hatched && !brokeHere)) {
    return (
      <Screen>
        <p role="status" className="mt-20 text-center text-neutral-500">알을 불러오는 중이에요</p>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex items-center justify-between">
        <Link href={`/g/${code}`} className="text-[13px] text-neutral-500 underline">홈으로</Link>
      </div>

      <section className="flex flex-col gap-2">
        <p className="text-[13px] font-bold text-neutral-500">하루 회고를 마칠 때마다 금 1줄</p>
        <ol className="flex justify-between rounded-xl border-2 border-neutral-200 px-3 py-2">
          {Array.from({ length: SEASON_DAYS }, (_, i) => (
            <li key={i} className="flex flex-col items-center gap-0.5">
              <EggArt variant={variant} cracks={Math.min(i + 1, cracks)} size={34} className={i < cracks ? "" : "opacity-30"} />
              <span className={`text-[11px] font-bold ${i === cracks - 1 ? "text-neutral-900" : "text-neutral-500"}`}>D{i + 1}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-col items-center gap-4 text-center">
        <p className="mt-2 text-[13px] font-bold text-neutral-500">{hatchDay ? "12월 24일 · 마지막 날" : "12월 24일에 깰 수 있어요"}</p>
        <h1 className="text-[22px] font-extrabold">{state.hatched ? "쩍!" : hatchDay ? "알을 두드려 깨 보세요" : "알이 자라는 중이에요"}</h1>

        <button
          type="button"
          onClick={onTap}
          aria-label="알 두드리기"
          className="relative rounded-full p-4 outline-none focus-visible:ring-4 focus-visible:ring-neutral-300"
        >
          <span
            className={`block transition-transform duration-150 active:scale-90 ${state.hatched ? "scale-110" : ""}`}
          >
            <EggArt variant={variant} cracks={cracks} tapCracks={hatchDay ? state.taps : 0} size={170} />
          </span>
          {hatchDay && taps > 0 && !state.hatched && (
            <span key={`t${taps}`} className="absolute right-0 top-6 animate-bounce rounded-lg border-2 border-neutral-900 bg-white px-2 py-0.5 text-[14px] font-extrabold">
              톡!
            </span>
          )}
        </button>

        {hatchDay ? (
          <>
            <div className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: TAPS_TO_HATCH }, (_, i) => (
                <span key={i} className={`h-3 w-3 rounded-full ${i < state.taps ? "bg-neutral-900" : "border-2 border-neutral-300"}`} />
              ))}
            </div>
            <p className="text-[14px] text-neutral-500" aria-live="polite">
              {state.hatched ? "알이 깨졌어요! 우리 모임 유형을 보러 가요" : `${state.remaining}번 더 두드리면 깨져요`}
            </p>
          </>
        ) : (
          <p className="text-[14px] text-neutral-500">지금은 금 {cracks}줄. 회고를 마칠 때마다 1줄씩 늘어나요</p>
        )}
      </div>

      <div className="flex-1" />
      <p className="text-center text-[12px] text-neutral-500">탭할 때마다 진동 + 금이 벌어짐 → 쩍! 유형 공개</p>
      {state.hatched && (
        <Link href={hatchHref} className="flex h-12 w-full items-center justify-center rounded-xl bg-neutral-900 text-[15px] font-bold text-white">
          부화 결과 보기
        </Link>
      )}
    </Screen>
  );
}
