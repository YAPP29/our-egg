"use client";

import { useState } from "react";
import Link from "next/link";
import { TYPES } from "@/lib/hatch";
import { useHatched, writeHatched } from "@/lib/hatch-state";
import { Screen } from "@/components/ui";

interface TypeView {
  name: string;
  tagline: string;
}

const button = "flex items-center justify-center rounded-xl text-[16px] font-bold";
const outline = `${button} h-[52px] border border-line bg-white`;

export function HatchResult({
  code,
  groupName,
  groupType,
  myType,
}: {
  code: string;
  groupName: string;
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
        <p role="status" className="mt-20 text-center text-sub">결과를 불러오는 중이에요</p>
      </Screen>
    );
  }

  if (!hatched) {
    return (
      <Screen>
        <div className="mt-20 flex flex-col items-center gap-3 text-center">
          <p className="text-[20px] font-bold">아직 알이 깨지지 않았어요</p>
          <p className="break-keep text-[16px] text-sub">12월 24일에 알을 두드려 깨면 우리 모임 유형이 나와요</p>
        </div>
        <Link href={`/g/${code}/egg`} className={`${button} h-[52px] bg-button text-white`}>
          알 보러 가기
        </Link>
        <Link href={`/g/${code}`} className="text-center text-[16px] font-bold text-sub">홈으로</Link>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="mt-4 flex flex-col items-center text-center">
        <p className="text-[12px] font-bold text-navy">12월 24일 · 크리스마스 이브</p>
        <h1 className="mt-5 text-[28px] font-bold">우리의 알이 깨어났어요!</h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/design/hatch/cat.webp" alt="" className="mt-4 h-[174px] w-[174px] object-contain" />
        <p className="mt-5 text-[16px] font-bold text-sub">{groupName}은</p>
        <h2 className="mt-1 text-[32px] font-bold">{groupType.name}</h2>
        <p className="mt-1 break-keep text-[16px] text-sub">{groupType.tagline}</p>
      </div>

      <div className="mt-2 flex flex-col gap-3">
        <Link href={`/g/${code}/recap/me`} className={`${button} h-[68px] bg-button text-white`}>내 리캡 · {myType.name}</Link>
        <Link href={`/g/${code}/recap/group`} className={`${button} h-[68px] bg-white text-navy shadow-soft`}>그룹 리캡 · {groupType.name}</Link>
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-6">
        <Link href={`/g/${code}/records`} className={outline}>회고 기록 모아 보기</Link>
        <Link href={`/g/${code}/match`} className={outline}>같은 유형 친구 만나기</Link>
        <div className="grid grid-cols-2 gap-3.5">
          <button type="button" onClick={shareCard} className={`${button} h-[52px] bg-brand text-white`}>알 카드 공유</button>
          <button type="button" onClick={() => setShowTypes((v) => !v)} aria-expanded={showTypes} className={`${button} h-[52px] bg-selected text-white`}>
            유형 도감
          </button>
        </div>
      </div>
      {shareMsg && <p className="text-center text-[12px] text-sub" aria-live="polite">{shareMsg}</p>}

      {showTypes && (
        <ul className="grid grid-cols-2 gap-2">
          {TYPES.map((t) => {
            const mine = t.name === myType.name;
            const ours = t.name === groupType.name;
            return (
              <li key={t.id} className={`rounded-2xl border p-3.5 ${ours || mine ? "border-brand bg-brand-soft" : "border-line bg-white"}`}>
                <p className="text-[14px] font-bold">{t.name}</p>
                <p className="mt-0.5 break-keep text-[12px] text-sub">{t.tagline}</p>
                {(ours || mine) && <p className="mt-1 text-[12px] font-bold text-brand">{ours ? "우리 모임" : "나"}</p>}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-between text-[12px] text-sub">
        <Link href={`/g/${code}`} className="underline">홈으로</Link>
        <button type="button" onClick={() => writeHatched(false)} className="underline">알 다시 붙이기 (시연용)</button>
      </div>
    </Screen>
  );
}
