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
import { GhostButton, Header, PrimaryButton, Screen } from "@/components/ui";
import { shareText } from "../../_components/share-button";
import { saveMyShare, useMyShare } from "./share-store";

export interface MyPreview {
  memberId: string;
  answerCount: number;
  typeId: TypeId;
  topWord: string | null;
}

export interface FriendCard {
  memberId: string;
  nickname: string;
  typeId: TypeId;
  answered: boolean;
  topWord: string | null;
}

const SCOPES: { id: ShareScope; label: string }[] = [
  { id: "all", label: "5장 전체" },
  { id: "type", label: "유형 한 장" },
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
        <p role="status" className="mt-20 text-center text-sub">불러오는 중이에요</p>
      </Screen>
    );
  }

  if (me.answerCount === 0) {
    return (
      <Screen>
        <div className="mt-20 flex flex-col items-center gap-3 text-center">
          <p className="text-[20px] font-bold">아직 공유할 리캡이 없어요</p>
          <p className="text-[16px] text-sub">회고에 하나라도 답하면 내 리캡이 만들어져요.</p>
          <Link href={`/g/${code}`} className="mt-4 flex h-[52px] items-center rounded-xl bg-button px-8 text-[16px] font-bold text-white">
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
      <Header title="리캡 공유" back={`/g/${code}/hatch`} />
      <div className="mt-4 flex flex-col gap-4">
        <h1 className="break-keep text-[28px] font-bold leading-[36px]">
          내 리캡을 공유하고
          <br />
          친구 리캡을 볼까요?
        </h1>
        {!myShare && friendShares.length > 0 && (
          <p className="text-[16px] text-sub">친구 {friendShares.length}명의 리캡이 기다리고 있어요.</p>
        )}
      </div>

      {/* 내 리캡 미리보기. 누르면 내 리캡을 다시 본다 */}
      <Link
        href={`/g/${code}/recap/me`}
        aria-label="내 리캡 다시 보기"
        className="mt-1 flex min-h-28 items-center gap-4 rounded-2xl bg-white py-3.5 pl-4 pr-5"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/design/fox.webp" alt="" className="h-[84px] w-[84px] shrink-0 object-contain" />
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="break-keep text-[20px] font-bold">나 · {type.name}</span>
          <span className="break-keep text-[16px] text-sub">
            {scope === "type" ? "유형 한 장" : me.topWord ? `5장 / 키워드 ${me.topWord}` : "5장"}
          </span>
        </span>
      </Link>

      {/* 공유 범위 */}
      <fieldset className="mt-3">
        <legend className="mb-3 text-[20px] font-bold">어디까지 보여 줄까요?</legend>
        <div className="grid grid-cols-2 gap-3.5">
          {SCOPES.map((s) => (
            <label
              key={s.id}
              className={`flex h-12 cursor-pointer items-center justify-center rounded-xl text-[16px] font-bold focus-within:ring-2 focus-within:ring-brand ${
                scope === s.id ? "bg-button text-white" : "bg-white text-navy"
              }`}
            >
              <input
                type="radio"
                name="scope"
                value={s.id}
                checked={scope === s.id}
                onChange={() => chooseScope(s.id)}
                className="sr-only"
              />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* 친구 리캡 */}
      <section aria-label="친구들의 리캡" className="mt-3 flex flex-col gap-3">
        <h2 className="text-[20px] font-bold">친구들의 리캡</h2>
        <ul className="grid grid-cols-3 gap-2.5">
          {friends.map((f) => {
            const open = canViewFriendRecap(shares, me.memberId, f.memberId) && f.answered;
            const friendShared = shares.some((s) => s.memberId === f.memberId);
            return (
              <li
                key={f.memberId}
                className="flex min-h-[116px] flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-white px-2 py-3 text-center"
              >
                {open ? (
                  <>
                    <span className="text-[12px] font-bold text-sub">{f.nickname}</span>
                    <span className="break-keep text-[16px] font-bold leading-tight">{getType(f.typeId).name}</span>
                    <span className="text-[12px] font-bold text-brand">
                      {friendShowsKeywords(shares, f.memberId) && f.topWord ? `# ${f.topWord}` : "유형만 공유했어요"}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[12px] font-bold text-sub">
                      {!friendShared ? "아직 공유 전" : f.answered ? "잠김" : "답이 없어요"}
                    </span>
                    <span className="text-[16px] font-bold">{f.nickname}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-auto flex flex-col gap-3 pt-5">
        {notice && (
          <p role="status" className="text-center text-[14px] text-sub">
            {notice}
          </p>
        )}
        {myShare ? (
          <p className="flex h-[52px] items-center justify-center text-[16px] font-bold text-navy">모임에 공유했어요</p>
        ) : (
          <PrimaryButton type="button" onClick={shareToGroup}>
            모임에 공유하고 친구 리캡 보기
          </PrimaryButton>
        )}
        <GhostButton type="button" onClick={shareToInsta}>
          인스타에도 올리기
        </GhostButton>
        <Link href={`/g/${code}/hatch`} className="py-2 text-center text-[16px] font-bold text-sub">
          나중에 할게요
        </Link>
      </div>
    </Screen>
  );
}
