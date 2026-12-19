"use client";

// 14 개인 리캡 사진 + 15 내 유형. 5장짜리 스토리.
import Image from "next/image";
import { buildMemberRecap, fallbackInsight, getType, summarizeForInsight } from "@/lib/hatch";
import type { HatchData } from "@/lib/hatch-api";
import { EmptyRecap, RecapGate } from "../_components/gate";
import { Eyebrow, Headline, PatCard, Story, type StoryCard } from "../_components/story";
import { Insight } from "./_components/insight";

export default function MyRecapPage() {
  return <RecapGate>{(data, code) => <MyRecap data={data} code={code} />}</RecapGate>;
}

function MyRecap({ data, code }: { data: HatchData; code: string }) {
  const { group, answers, topics, meId } = data;
  const topicTitle = (day: number) => topics.find((t) => t.day === day)?.title ?? "";
  const me = group.members.find((m) => m.id === meId);
  const recap = buildMemberRecap(meId, answers, topics.length);

  if (!me || recap.answerCount === 0) {
    return <EmptyRecap title="아직 리캡을 만들 답이 없어요" body="회고에 하나라도 답하면 내 리캡이 만들어져요." href={`/g/${code}`} />;
  }

  const type = getType(recap.typeId);
  const [top, ...restWords] = recap.topWords;
  const photos = recap.photos.filter((p) => p.photoUrl);
  const outro = "콕콕에서 같이 한 해를 돌아봤어요";

  const cards: StoryCard[] = [
    // ① 표지
    {
      text: `${me.nickname}님의 나의 2026 리캡\n${outro}`,
      body: (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/design/egg-snow.webp" alt="" className="mb-6 h-[202px] w-[202px] object-contain" />
          <Eyebrow>{me.nickname}님의</Eyebrow>
          <h1 className="mt-2 text-[32px] font-bold leading-tight">나의 2026 리캡</h1>
          <p className="mt-4 break-keep text-[16px] text-sub">
            {group.name}에서 {recap.answerCount}일 동안 회고했어요
          </p>
        </div>
      ),
    },

    // ② 가장 많이 나온 말 + 사진
    {
      text: `${top ? `올해 내 답에 가장 자주 등장한 말은 '${top.word}'` : "나의 2026 리캡"}\n${outro}`,
      body: (
        <>
          <Eyebrow>내 답에 가장 자주 등장한 말</Eyebrow>
          <Headline>{top ? top.word : "자주 나온 말을 찾지 못했어요"}</Headline>
          {top && (
            <p className="mt-1 break-keep text-[16px] text-sub">
              {top.count}번 썼어요
              {restWords.length > 0 && ` · 그다음은 ${restWords.map((w) => w.word).join(", ")}`}
            </p>
          )}
          {photos.length > 0 ? (
            <ul className="mt-5 grid grid-cols-2 gap-3.5">
              {photos.map((p) => (
                <li key={p.day} className="text-center text-[12px] font-medium text-navy">
                  <span className="relative mb-2 block aspect-square overflow-hidden rounded-2xl">
                    <Image src={p.photoUrl!} alt={`DAY ${p.day} 사진`} fill unoptimized className="object-cover" />
                  </span>
                  12월 {18 + p.day}일
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl bg-white px-5 py-8 text-center text-[16px] text-sub shadow-soft">올린 사진이 없어요</p>
          )}
        </>
      ),
    },

    // ③ 가장 많이 토닥 받은 답
    {
      text: `${recap.mostPatted ? `친구들에게 토닥 ${recap.mostPatted.pats}번을 받았어요` : "나의 2026 리캡"}\n${outro}`,
      body: (
        <div className="flex flex-1 flex-col justify-center">
          <Eyebrow>친구들이 가장 많이 토닥인 내 답</Eyebrow>
          {recap.mostPatted ? (
            <>
              <Headline>토닥 {recap.mostPatted.pats}번을 받았어요</Headline>
              <PatCard
                caption={`DAY ${recap.mostPatted.day} · ${topicTitle(recap.mostPatted.day)}`}
                text={recap.mostPatted.happened}
                pats={recap.mostPatted.pats}
              />
            </>
          ) : (
            <Headline>아직 토닥을 받은 답이 없어요</Headline>
          )}
        </div>
      ),
    },

    // ④ 이어갈 점 모음
    {
      text: `내년에도 이어 갈 ${recap.carryOns.length}가지\n${outro}`,
      body: (
        <>
          <Eyebrow>내가 꼽은 이어갈 점</Eyebrow>
          <Headline>내년에도 이어 갈 {recap.carryOns.length}가지</Headline>
          {recap.carryOns.length > 0 ? (
            <ol className="mt-6 flex flex-col gap-3">
              {recap.carryOns.map((c) => (
                <li key={c.day} className="rounded-2xl bg-white p-5 shadow-soft">
                  <span className="text-[12px] font-bold text-brand">DAY {c.day}</span>
                  <p className="mt-1 break-keep text-[16px] font-medium leading-snug">{c.text}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-6 text-[16px] text-sub">이어갈 점을 적은 날이 없어요</p>
          )}
        </>
      ),
    },

    // ⑤ 내 유형 + 콕콕 인사이트
    {
      text: `나의 2026 리캡: ${type.name}\n${type.tagline}${top ? `\n올해 가장 많이 쓴 말은 '${top.word}'` : ""}\n${outro}`,
      body: (
        <div className="flex flex-1 flex-col justify-center">
          <div className="flex flex-col items-center text-center">
            {/* 원본이 112px이라 더 키우면 흐려진다 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/design/lobby-fox.webp" alt="" width={112} height={112} className="mb-6" />
            <Eyebrow>올해의 나는</Eyebrow>
            <h2 className="mt-2 text-[32px] font-bold leading-tight">{type.name}</h2>
            <p className="mb-8 mt-4 break-keep text-[16px] text-sub">{type.tagline}</p>
          </div>
          <Insight typeId={type.id} summary={summarizeForInsight(recap)} fallback={fallbackInsight(type.id)} />
        </div>
      ),
    },
  ];

  return (
    <Story
      cards={cards}
      title="나의 2026 리캡"
      closeHref={`/g/${code}/hatch`}
      nextLabel="다음으로"
      end={{ href: `/g/${code}/match`, label: "유형 둘러보기" }}
    />
  );
}
