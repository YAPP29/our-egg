"use client";

// 16 그룹 리캡. 5장짜리 스토리.
import Image from "next/image";
import { buildGroupRecap, getType } from "@/lib/hatch";
import type { HatchData } from "@/lib/hatch-api";
import { EmptyRecap, RecapGate } from "../_components/gate";
import { Eyebrow, Headline, PatCard, Story, type StoryCard } from "../_components/story";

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

  const kingAnswers = answers.filter((a) => a.memberId === king?.member.id);
  const kingQuote = (kingAnswers.find((a) => a.photoUrl) ?? kingAnswers[0])?.happened;
  const [kingPhoto, ...morePhotos] = recap.busiestPhotos;
  const title = `${group.name} · 그룹 리캡`;

  const cards: StoryCard[] = [
    // ① 공통 고민
    {
      text: `${group.name}의 2026 리캡${top ? `\n우리의 공통 고민은 '${top.word}'` : ""}`,
      body: (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Eyebrow>{group.name}의 공통 고민</Eyebrow>
          {top ? (
            <>
              <p className="mt-4 text-[56px] font-bold leading-none">{top.word}</p>
              <p className="mt-4 text-[16px] text-sub">우리 답에 {top.count}번 나왔어요</p>
              {restWords.length > 0 && (
                <ul className="mt-6 flex flex-wrap justify-center gap-2">
                  {restWords.map((w) => (
                    <li key={w.word} className="rounded-full bg-white px-4 py-2 text-[16px] font-bold shadow-soft">
                      {w.word} <span className="text-brand">{w.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <Headline>같이 쓴 말을 찾지 못했어요</Headline>
          )}
          <p className="mt-10 text-[16px] text-sub">
            {group.members.length}명이 남긴 답 {recap.answerCount}개를 모아 봤어요
          </p>
        </div>
      ),
    },

    // ② 최고 토닥
    {
      text: `${group.name}의 2026 리캡${best ? `\n토닥 ${best.pats}번을 받은 올해의 최고 토닥은 ${nickname(best.memberId)}` : ""}`,
      body: (
        <div className="flex flex-1 flex-col justify-center">
          <Eyebrow>올해의 최고 토닥</Eyebrow>
          {best ? (
            <>
              <Headline>토닥 {best.pats}번을 받은 답</Headline>
              <PatCard
                caption={`${nickname(best.memberId)} · DAY ${best.day} ${topicTitle(best.day)}`}
                text={best.happened}
                pats={best.pats}
              />
            </>
          ) : (
            <Headline>아직 토닥을 받은 답이 없어요</Headline>
          )}
        </div>
      ),
    },

    // ③ 올해의 다사다난상
    {
      text: `${group.name}의 2026 리캡${king ? `\n올해의 다사다난상은 ${king.member.nickname}` : ""}`,
      body: (
        <div className="flex flex-1 flex-col justify-center text-center">
          <p className="text-[16px] font-bold text-award">올해의 다사다난상</p>
          {king ? (
            <>
              <h2 className="text-[32px] font-bold leading-tight">
                {king.member.nickname}
                {king.member.id === meId && " (나)"}
              </h2>
              <p className="mt-1 text-[16px] text-sub">투표에서 {king.votes}표를 받았어요</p>
              {kingPhoto && (
                <div className="relative mt-4 aspect-square overflow-hidden rounded-2xl">
                  <Image src={kingPhoto} alt={`${king.member.nickname}의 사진 1`} fill unoptimized className="object-cover" />
                </div>
              )}
              {morePhotos.length > 0 && (
                <ul className="mt-3 grid grid-cols-4 gap-3">
                  {morePhotos.map((src, i) => (
                    <li key={src} className="relative aspect-square overflow-hidden rounded-xl">
                      <Image src={src} alt={`${king.member.nickname}의 사진 ${i + 2}`} fill unoptimized className="object-cover" />
                    </li>
                  ))}
                </ul>
              )}
              {kingQuote && <p className="mt-5 break-keep text-[16px] font-bold">“{kingQuote}”</p>}
            </>
          ) : (
            <Headline>아직 투표가 없어요</Headline>
          )}
        </div>
      ),
    },

    // ④ 모임원 유형 모음
    {
      text: `${group.name}의 2026 리캡\n우리는 이런 사람들`,
      body: (
        <>
          <Eyebrow>우리는 이런 사람들</Eyebrow>
          <Headline>모임원 유형 모음</Headline>
          <ul className="mt-6 flex flex-col gap-3">
            {recap.memberTypes.map(({ member, typeId, answered }) => {
              const t = getType(typeId);
              return (
                <li key={member.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft">
                  <span className="w-16 shrink-0 break-all text-[16px] font-bold">
                    {member.nickname}
                    {member.id === meId && <span className="block text-[12px] text-brand">나</span>}
                  </span>
                  {answered ? (
                    <span className="min-w-0">
                      <span className="block text-[16px] font-bold">{t.name}</span>
                      <span className="block break-keep text-[12px] text-sub">{t.tagline}</span>
                    </span>
                  ) : (
                    <span className="text-[16px] text-sub">답이 없어서 유형이 없어요</span>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      ),
    },

    // ⑤ 모임 유형
    {
      text: `${group.name}의 2026 리캡: ${type.name}\n${type.tagline}이 모인 모임${top ? `\n우리의 공통 고민은 '${top.word}'` : ""}${king ? `\n올해의 다사다난상은 ${king.member.nickname}` : ""}`,
      body: (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/design/egg-snow.webp" alt="" className="mb-6 h-[202px] w-[202px] object-contain" />
          <Eyebrow>우리 모임을 합치면</Eyebrow>
          <h2 className="mt-2 text-[32px] font-bold leading-tight">{type.name}</h2>
          <p className="mt-4 break-keep text-[16px] text-sub">{type.tagline}이 모인 모임</p>
          <p className="mt-8 break-keep rounded-2xl bg-white p-5 text-[16px] leading-relaxed shadow-soft">
            {sameType > 0
              ? `${sameType}명이 ${type.name}이고, 모두의 답을 합쳐도 ${type.name}이 나왔어요.`
              : `이 유형인 사람은 없지만, 모두의 답을 합치니 ${type.name}이 나왔어요.`}
          </p>
        </div>
      ),
    },
  ];

  return (
    <Story
      cards={cards}
      title={title}
      closeHref={`/g/${code}/hatch`}
      nextLabel="다음 장 보기"
      end={{ href: `/g/${code}/recap/share`, label: "다음으로" }}
    />
  );
}
