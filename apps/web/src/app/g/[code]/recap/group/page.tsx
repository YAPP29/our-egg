"use client";

// 16 그룹 리캡. 5장짜리 스토리.
import Image from "next/image";
import Link from "next/link";
import { buildGroupRecap, getType } from "@/lib/hatch";
import type { HatchData } from "@/lib/hatch-api";
import { EmptyRecap, RecapGate } from "../_components/gate";
import { Eyebrow, Headline, Story, Tappable } from "../_components/story";
import { ShareButton } from "../_components/share-button";

export default function GroupRecapPage() {
  return <RecapGate>{(data, code) => <GroupRecap data={data} code={code} />}</RecapGate>;
}

function GroupRecap({ data, code }: { data: HatchData; code: string }) {
  const { group, answers, votes, topics, meId } = data;
  const topicTitle = (day: number) => topics.find((t) => t.day === day)?.title ?? "";
  const nickname = (id: string) => group.members.find((m) => m.id === id)?.nickname ?? "";
  const recap = buildGroupRecap(group, answers, votes);

  if (recap.answerCount === 0) {
    return <EmptyRecap title="아직 모임 리캡을 만들 답이 없어요" body="모임원이 회고에 답하면 우리 모임 리캡이 만들어져요." href={`/g/${code}`} />;
  }

  const type = getType(recap.typeId);
  const [top, ...restWords] = recap.topWords;
  const king = recap.busiest;
  const best = recap.mostPatted;
  const sameType = recap.memberTypes.filter((m) => m.answered && m.typeId === type.id).length;

  const cards = [
    // ① 공통 고민
    <div key="worry" className="flex flex-1 flex-col justify-center">
      <Eyebrow>{group.name}의 공통 고민</Eyebrow>
      {top ? (
        <>
          <p className="mt-4 text-[56px] leading-none font-extrabold text-neutral-300">{top.word}</p>
          <p className="mt-3 text-[15px] text-white/90">우리 답에 {top.count}번 나왔어요</p>
          {restWords.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {restWords.map((w) => (
                <li key={w.word} className="rounded-full bg-white/15 px-3.5 py-1.5 text-[14px] font-bold">
                  {w.word} <span className="text-white/70">{w.count}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <Headline>같이 쓴 말을 찾지 못했어요</Headline>
      )}
      <p className="mt-10 text-[13px] text-white/80">
        {group.members.length}명이 남긴 답 {recap.answerCount}개를 모아 봤어요
      </p>
    </div>,

    // ② 올해의 다사다난왕
    <div key="king" className="flex flex-1 flex-col">
      <Eyebrow>올해의 다사다난왕</Eyebrow>
      {king ? (
        <>
          <Headline>
            <span className="text-neutral-300">{king.member.nickname}</span>
            {king.member.id === meId && " (나)"}
          </Headline>
          <p className="mt-1 text-[15px] text-white/90">투표에서 {king.votes}표를 받았어요</p>
          {recap.busiestPhotos.length > 0 ? (
            <ul className={`mt-6 grid gap-2 ${recap.busiestPhotos.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
              {recap.busiestPhotos.map((src, i) => (
                <li key={src} className="relative aspect-square overflow-hidden rounded-2xl bg-white/10">
                  <Image src={src} alt={`${king.member.nickname}의 사진 ${i + 1}`} fill unoptimized className="object-cover" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl border-2 border-dashed border-white/40 px-4 py-8 text-center text-[14px] text-white/80">
              올린 사진이 없어요
            </p>
          )}
        </>
      ) : (
        <Headline>아직 투표가 없어요</Headline>
      )}
    </div>,

    // ③ 최고 토닥
    <div key="pats" className="flex flex-1 flex-col justify-center">
      <Eyebrow>올해의 최고 토닥</Eyebrow>
      {best ? (
        <>
          <Headline>토닥 {best.pats}번을 받은 답</Headline>
          <figure className="mt-6 rounded-2xl bg-white p-5 text-neutral-900">
            <figcaption className="text-[12px] font-bold text-neutral-500">
              {nickname(best.memberId)} · DAY {best.day} {topicTitle(best.day)}
            </figcaption>
            <blockquote className="mt-2 text-[17px] leading-relaxed font-bold break-keep">{best.happened}</blockquote>
            <p className="mt-3 inline-block rounded-full bg-neutral-100 px-3 py-1 text-[12px] font-bold text-neutral-700">
              토닥 {best.pats}
            </p>
          </figure>
        </>
      ) : (
        <Headline>아직 토닥을 받은 답이 없어요</Headline>
      )}
    </div>,

    // ④ 모임원 유형 모음
    <div key="members" className="flex flex-1 flex-col">
      <Eyebrow>우리는 이런 사람들</Eyebrow>
      <Headline>모임원 유형 모음</Headline>
      <ul className="mt-6 flex flex-col gap-2.5">
        {recap.memberTypes.map(({ member, typeId, answered }) => {
          const t = getType(typeId);
          return (
            <li key={member.id} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-neutral-900">
              <span className="w-14 shrink-0 text-[14px] font-extrabold">
                {member.nickname}
                {member.id === meId && <span className="block text-[11px] font-bold text-neutral-500">나</span>}
              </span>
              {answered ? (
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold text-neutral-700">{t.name}</span>
                  <span className="block text-[12px] text-neutral-500">{t.tagline}</span>
                </span>
              ) : (
                <span className="text-[14px] text-neutral-500">답이 없어서 유형이 없어요</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>,

    // ⑤ 모임 유형
    <div key="type" className="flex flex-1 flex-col">
      <Eyebrow>우리 모임을 합치면</Eyebrow>
      <h2 className="mt-2 text-[34px] leading-tight font-extrabold text-neutral-300">{type.name}</h2>
      <p className="mt-1 text-[15px] font-bold">{type.tagline}이 모인 모임</p>
      <p className="mt-6 rounded-2xl bg-white/15 p-4 text-[14px] leading-relaxed break-keep">
        {sameType > 0
          ? `${sameType}명이 ${type.name}이고, 모두의 답을 합쳐도 ${type.name}이 나왔어요.`
          : `이 유형인 사람은 없지만, 모두의 답을 합치니 ${type.name}이 나왔어요.`}
      </p>
      <div className="flex-1" />
      <Tappable className="mt-6 flex flex-col gap-2">
        <ShareButton
          title={`${group.name} 2026 리캡`}
          text={`${group.name}의 2026 리캡: ${type.name}\n${type.tagline}이 모인 모임${top ? `\n우리의 공통 고민은 '${top.word}'` : ""}${king ? `\n올해의 다사다난왕은 ${king.member.nickname}` : ""}`}
          className="h-12 w-full rounded-xl border-2 border-white text-[15px] font-bold"
        />
        <Link
          href={`/g/${code}/recap/share`}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-white text-[15px] font-bold text-neutral-900"
        >
          다음으로 →
        </Link>
      </Tappable>
    </div>,
  ];

  return <Story cards={cards} tone="mid" closeHref={`/g/${code}/hatch`} label={`${group.name} 2026 리캡`} />;
}
