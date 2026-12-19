"use client";

import { useState } from "react";
import Link from "next/link";
import { TYPES, type EggVariant } from "@/lib/hatch";
import { useHatched, writeHatched } from "@/lib/hatch-state";
import { Screen } from "@/components/ui";
import { HatchedShell } from "../../egg/_components/egg-art";

interface TypeView {
  name: string;
  tagline: string;
}

const outline = "flex h-12 items-center justify-center rounded-xl border-2 border-neutral-200 text-[15px] font-bold";

export function HatchResult({
  code,
  groupName,
  variant,
  groupType,
  myType,
}: {
  code: string;
  groupName: string;
  variant: EggVariant;
  groupType: TypeView;
  myType: TypeView;
}) {
  const hatched = useHatched();
  const [showTypes, setShowTypes] = useState(false);
  const [shareMsg, setShareMsg] = useState("");

  async function shareCard() {
    const text = `우리 모임은 ${groupType.name}! ${groupType.tagline}. 나는 ${myType.name}. #콕콕`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "콕콕", text, url: window.location.origin });
      } else {
        await navigator.clipboard.writeText(text);
        setShareMsg("문구를 복사했어요");
      }
    } catch {
      setShareMsg("공유하지 못했어요. 다시 시도해 주세요");
    }
  }

  if (hatched === null) {
    return (
      <Screen>
        <p role="status" className="mt-20 text-center text-neutral-500">결과를 불러오는 중이에요</p>
      </Screen>
    );
  }

  if (!hatched) {
    return (
      <Screen>
        <div className="mt-20 flex flex-col items-center gap-3 text-center">
          <p className="text-[20px] font-extrabold">아직 알이 깨지지 않았어요</p>
          <p className="text-[14px] text-neutral-500">12월 24일에 알을 두드려 깨면 우리 모임 유형이 나와요</p>
        </div>
        <Link href={`/g/${code}/egg`} className="flex h-12 w-full items-center justify-center rounded-xl bg-neutral-900 text-[15px] font-bold text-white">
          알 보러 가기
        </Link>
        <Link href={`/g/${code}`} className="text-center text-[13px] text-neutral-500 underline">홈으로</Link>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="text-[13px] font-bold text-neutral-500">12월 24일 자정 · 알이 깨졌어요</p>
        <HatchedShell variant={variant} size={180} />
        <p className="text-[14px] text-neutral-500">{groupName}은</p>
        <h1 className="text-[28px] font-extrabold">{groupType.name}</h1>
        <p className="text-[14px] text-neutral-500">{groupType.tagline}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Link href={`/g/${code}/recap/me`} className="flex items-center rounded-2xl bg-neutral-900 px-4 py-3 text-white">
          <span className="flex flex-1 flex-col">
            <span className="text-[12px] font-bold opacity-70">내 리캡 · 5장</span>
            <span className="text-[18px] font-extrabold">{myType.name}</span>
          </span>
          <span aria-hidden="true" className="text-[20px] font-bold">›</span>
        </Link>
        <Link href={`/g/${code}/recap/group`} className="flex items-center rounded-2xl bg-neutral-700 px-4 py-3 text-white">
          <span className="flex flex-1 flex-col">
            <span className="text-[12px] font-bold opacity-70">그룹 리캡 · 5장</span>
            <span className="text-[18px] font-extrabold">{groupType.name}</span>
          </span>
          <span aria-hidden="true" className="text-[20px] font-bold">›</span>
        </Link>
      </div>

      <Link href={`/g/${code}/records`} className={outline}>회고 기록 모아 보기</Link>
      <Link href={`/g/${code}/match`} className={outline}>같은 유형 친구 만나기</Link>
      <div className="flex gap-2">
        <button type="button" onClick={shareCard} className={`${outline} flex-1`}>알 카드 공유</button>
        <button type="button" onClick={() => setShowTypes((v) => !v)} aria-expanded={showTypes} className={`${outline} flex-1`}>
          유형 도감
        </button>
      </div>
      {shareMsg && <p className="text-center text-[12px] text-neutral-500" aria-live="polite">{shareMsg}</p>}

      {showTypes && (
        <ul className="grid grid-cols-2 gap-2">
          {TYPES.map((t) => {
            const mine = t.name === myType.name;
            const ours = t.name === groupType.name;
            return (
              <li key={t.id} className={`rounded-xl border-2 p-3 ${ours || mine ? "border-neutral-900 bg-neutral-100" : "border-neutral-200"}`}>
                <p className="text-[14px] font-extrabold">{t.name}</p>
                <p className="mt-0.5 text-[12px] text-neutral-500">{t.tagline}</p>
                {(ours || mine) && <p className="mt-1 text-[11px] font-bold">{ours ? "우리 모임" : "나"}</p>}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-between text-[12px] text-neutral-500">
        <Link href={`/g/${code}`} className="underline">홈으로</Link>
        <button type="button" onClick={() => writeHatched(false)} className="underline">알 다시 붙이기 (시연용)</button>
      </div>
    </Screen>
  );
}
