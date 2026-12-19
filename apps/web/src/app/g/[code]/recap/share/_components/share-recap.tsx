"use client";

import { useState } from "react";
import Link from "next/link";
import {
  canViewFriendRecap,
  friendShowsKeywords,
  getType,
  upsertShare,
  type RecapShare,
  type ShareScope,
  type TypeId,
} from "@/lib/hatch";
import { PrimaryButton, GhostButton, Screen } from "@/components/ui";
import { shareText } from "../../_components/share-button";
import { saveMyShare, useMyShare } from "./share-store";

export interface MyPreview {
  memberId: string;
  answerCount: number;
  typeId: TypeId;
  topWord: string | null;
  photoCount: number;
  pats: number;
}

export interface FriendCard {
  memberId: string;
  nickname: string;
  typeId: TypeId;
  answered: boolean;
  topWord: string | null;
}

const SCOPES: { id: ShareScope; label: string; hint: string }[] = [
  { id: "all", label: "5장 전부", hint: "키워드·사진·토닥까지" },
  { id: "type", label: "유형 장만", hint: "내 유형과 인사이트만" },
];


export function ShareRecap({
  code,
  me,
  friends,
  friendShares,
}: {
  code: string;
  me: MyPreview;
  friends: FriendCard[];
  friendShares: RecapShare[];
}) {
  const myShare = useMyShare(me.memberId);
  const [draftScope, setDraftScope] = useState<ShareScope>("all");
  const [notice, setNotice] = useState<string | null>(null);

  if (myShare === undefined) {
    return (
      <Screen>
        <p role="status" className="mt-20 text-center text-neutral-500">불러오는 중이에요</p>
      </Screen>
    );
  }

  if (me.answerCount === 0) {
    return (
      <Screen>
        <div className="mt-20 flex flex-col items-center gap-3 text-center">
          <p className="text-[20px] font-extrabold">아직 공유할 리캡이 없어요</p>
          <p className="text-[14px] text-neutral-500">회고에 하나라도 답하면 내 리캡이 만들어져요.</p>
          <Link href={`/g/${code}`} className="mt-4 rounded-xl bg-neutral-900 px-5 py-3 text-[15px] font-bold text-white">
            홈으로
          </Link>
        </div>
      </Screen>
    );
  }

  const scope = myShare?.scope ?? draftScope;
  const shares = myShare ? upsertShare(friendShares, myShare) : friendShares;
  const type = getType(me.typeId);

  const chooseScope = (next: ShareScope) => {
    setDraftScope(next);
    // 이미 공유했으면 범위를 바꾸는 즉시 모임에도 반영한다.
    if (myShare && !saveMyShare(next)) setNotice("저장하지 못했어요. 잠시 뒤 다시 해 주세요.");
  };

  const shareToGroup = () => {
    setNotice(saveMyShare(draftScope) ? null : "공유하지 못했어요. 잠시 뒤 다시 해 주세요.");
  };

  const shareToInsta = async () => {
    const text =
      scope === "all" && me.topWord
        ? `나의 2026 리캡: ${type.name}\n올해 가장 많이 쓴 말은 '${me.topWord}'\n콕콕에서 친구들과 한 해를 돌아봤어요`
        : `나의 2026 리캡: ${type.name}\n${type.tagline}\n콕콕에서 친구들과 한 해를 돌아봤어요`;
    const r = await shareText("나의 2026 리캡", text);
    if (r === "copied") setNotice("문구를 복사했어요. 인스타 스토리에 붙여 넣어 보세요.");
    else if (r === "failed") setNotice("공유하지 못했어요. 잠시 뒤 다시 해 주세요.");
    else setNotice(null);
  };

  return (
    <Screen>
      <h1 className="text-[22px] leading-snug font-extrabold break-keep">
        내 리캡을 공유하고
        <br />
        친구 리캡을 볼까요?
      </h1>

      {/* 내 리캡 미리보기 */}
      <section aria-label="내 리캡 미리보기" className="rounded-2xl bg-neutral-900 p-5 text-white">
        <p className="text-[12px] font-bold text-white/80">나의 2026 리캡</p>
        <p className="mt-1 text-[22px] font-extrabold text-neutral-300">{type.name}</p>
        <p className="text-[13px] text-white/90">{type.tagline}</p>
        {scope === "all" ? (
          <ul className="mt-4 flex flex-wrap gap-1.5 text-[12px] font-bold">
            {me.topWord && <li className="rounded-full bg-white/15 px-2.5 py-1">가장 많이 쓴 말 {me.topWord}</li>}
            <li className="rounded-full bg-white/15 px-2.5 py-1">사진 {me.photoCount}장</li>
            {me.pats > 0 && <li className="rounded-full bg-white/15 px-2.5 py-1">최고 토닥 {me.pats}</li>}
          </ul>
        ) : (
          <p className="mt-4 text-[12px] text-white/70">유형 장만 보여 줘요</p>
        )}
        <Link href={`/g/${code}/recap/me`} className="mt-4 inline-block text-[12px] font-bold text-white/80 underline">
          내 리캡 다시 보기
        </Link>
      </section>

      {/* 공유 범위 */}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-bold">어디까지 보여 줄까요?</legend>
        <div className="grid grid-cols-2 gap-2">
          {SCOPES.map((s) => {
            const on = scope === s.id;
            return (
              <label
                key={s.id}
                className={`flex cursor-pointer flex-col gap-0.5 rounded-xl border-2 p-3 ${on ? "border-neutral-900 bg-white" : "border-neutral-200 bg-white"}`}
              >
                <input
                  type="radio"
                  name="scope"
                  value={s.id}
                  checked={on}
                  onChange={() => chooseScope(s.id)}
                  className="sr-only"
                />
                <span className="text-[15px] font-bold">
                  {on ? "● " : "○ "}
                  {s.label}
                </span>
                <span className="text-[12px] text-neutral-500">{s.hint}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 친구 리캡 */}
      <section aria-label="친구 리캡" className="flex flex-col gap-2">
        <p className="text-[15px] font-bold">친구 리캡</p>
        <ul className="grid grid-cols-3 gap-2">
          {friends.map((f) => {
            const open = canViewFriendRecap(shares, me.memberId, f.memberId);
            const friendShared = shares.some((s) => s.memberId === f.memberId);
            const t = getType(f.typeId);
            return (
              <li key={f.memberId} className="flex aspect-[3/4] flex-col overflow-hidden rounded-xl border-2 border-neutral-200 bg-white">
                {open && f.answered ? (
                  <div className="flex flex-1 flex-col p-2.5">
                    <span className="text-[12px] font-bold text-neutral-500">{f.nickname}</span>
                    <span className="mt-1 text-[14px] leading-tight font-extrabold text-neutral-700 break-keep">{t.name}</span>
                    <span className="flex-1" />
                    {friendShowsKeywords(shares, f.memberId) && f.topWord ? (
                      <span className="self-start rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-bold"># {f.topWord}</span>
                    ) : (
                      <span className="text-[10px] text-neutral-500">유형만 공유했어요</span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-1 bg-neutral-100 p-2 text-center">
                    <span className="text-[12px] font-bold">{f.nickname}</span>
                    <span className="text-[11px] text-neutral-500">
                      {!friendShared ? "아직 공유 전" : f.answered ? "잠겨 있어요" : "답이 없어요"}
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {!myShare && <p className="text-[12px] text-neutral-500">내 리캡을 공유하면 친구 리캡이 열려요.</p>}
      </section>

      <div className="flex-1" />

      <div className="flex flex-col gap-2">
        {notice && (
          <p role="status" className="text-center text-[13px] text-neutral-700">
            {notice}
          </p>
        )}
        {myShare ? (
          <p className="flex h-12 items-center justify-center rounded-xl bg-neutral-100 text-[15px] font-bold">
            모임에 공유했어요
          </p>
        ) : (
          <PrimaryButton type="button" onClick={shareToGroup}>
            모임에 공유하고 친구 리캡 보기
          </PrimaryButton>
        )}
        <GhostButton type="button" onClick={shareToInsta}>
          인스타에도 올리기
        </GhostButton>
        <Link href={`/g/${code}/hatch`} className="py-2 text-center text-[13px] text-neutral-500 underline">
          나중에
        </Link>
      </div>
    </Screen>
  );
}
