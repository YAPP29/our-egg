"use client";

// 14 개인 리캡 사진 + 15 내 유형. 5장짜리 스토리.
import Image from "next/image";
import Link from "next/link";
import { buildMemberRecap, fallbackInsight, getType, summarizeForInsight } from "@/lib/hatch";
import type { HatchData } from "@/lib/hatch-api";
import { EmptyRecap, RecapGate } from "../_components/gate";
import { Eyebrow, Headline, Story, Tappable } from "../_components/story";
import { ShareButton } from "../_components/share-button";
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
  const photoCount = recap.photos.filter((p) => p.photoUrl).length;

  const cards = [
    // ① 표지
    <div key="cover" className="flex flex-1 flex-col justify-center">
      <span className="mx-auto mb-10 block h-36 w-28 rounded-[50%_50%_46%_46%/60%_60%_40%_40%] bg-neutral-300" aria-hidden />
      <Eyebrow>{me.nickname}님의</Eyebrow>
      <h1 className="mt-2 text-[36px] leading-tight font-extrabold">
        나의 2026
        <br />
        리캡
      </h1>
      <p className="mt-4 text-[15px] text-white/80">
        {group.name}에서 {recap.answerCount}일 동안 회고했어요
      </p>
    </div>,

    // ② 가장 많이 나온 말 + 사진
    <div key="words" className="flex flex-1 flex-col">
      <Eyebrow>내 답에 가장 많이 나온 말</Eyebrow>
      {top ? (
        <>
          <p className="mt-3 text-[56px] leading-none font-extrabold text-neutral-300">{top.word}</p>
          <p className="mt-2 text-[14px] text-white/80">
            {top.count}번 썼어요
            {restWords.length > 0 && ` · 그다음은 ${restWords.map((w) => w.word).join(", ")}`}
          </p>
        </>
      ) : (
        <p className="mt-3 text-[18px] font-bold">자주 나온 말을 찾지 못했어요</p>
      )}
      <p className="mt-8 text-[13px] font-bold text-white/80">
        내가 올린 사진 {photoCount > 0 ? `${photoCount}장` : ""}
      </p>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {recap.photos.map((p) => (
          <li key={p.day} className="relative aspect-square overflow-hidden rounded-xl bg-white/10">
            {p.photoUrl ? (
              <Image src={p.photoUrl} alt={`DAY ${p.day} 사진`} fill unoptimized className="object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center rounded-xl border-2 border-dashed border-white/30 text-[11px] text-white/60">
                사진 없음
              </span>
            )}
            <span className="absolute top-1.5 left-1.5 rounded-md bg-neutral-900/60 px-1.5 py-0.5 text-[10px] font-bold text-white">
              DAY {p.day}
            </span>
          </li>
        ))}
      </ul>
    </div>,

    // ③ 가장 많이 토닥 받은 답
    <div key="pats" className="flex flex-1 flex-col justify-center">
      <Eyebrow>친구들이 가장 많이 토닥인 내 답</Eyebrow>
      {recap.mostPatted ? (
        <>
          <Headline>토닥 {recap.mostPatted.pats}번을 받았어요</Headline>
          <figure className="mt-6 rounded-2xl bg-white p-5 text-neutral-900">
            <figcaption className="text-[12px] font-bold text-neutral-500">
              DAY {recap.mostPatted.day} · {topicTitle(recap.mostPatted.day)}
            </figcaption>
            <blockquote className="mt-2 text-[17px] leading-relaxed font-bold break-keep">
              {recap.mostPatted.happened}
            </blockquote>
            <p className="mt-3 inline-block rounded-full bg-neutral-100 px-3 py-1 text-[12px] font-bold text-neutral-700">
              토닥 {recap.mostPatted.pats}
            </p>
          </figure>
        </>
      ) : (
        <Headline>아직 토닥을 받은 답이 없어요</Headline>
      )}
    </div>,

    // ④ 이어갈 점 모음
    <div key="carry" className="flex flex-1 flex-col">
      <Eyebrow>내가 꼽은 이어갈 점</Eyebrow>
      <Headline>내년에도 이어 갈 {recap.carryOns.length}가지</Headline>
      {recap.carryOns.length > 0 ? (
        <ol className="mt-6 flex flex-col gap-2.5">
          {recap.carryOns.map((c) => (
            <li key={c.day} className="flex items-start gap-3 rounded-xl bg-white/10 px-4 py-3">
              <span className="mt-0.5 shrink-0 text-[11px] font-extrabold text-neutral-300">DAY {c.day}</span>
              <span className="text-[15px] leading-snug font-bold break-keep">{c.text}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-6 text-[15px] text-white/80">이어갈 점을 적은 날이 없어요</p>
      )}
    </div>,

    // ⑤ 내 유형 + 콕콕 인사이트
    <div key="type" className="flex flex-1 flex-col">
      <Eyebrow>8가지 유형 중 나는</Eyebrow>
      <h2 className="mt-2 text-[34px] leading-tight font-extrabold text-neutral-300">{type.name}</h2>
      <p className="mt-1 text-[15px] font-bold">{type.tagline}</p>
      <Tappable className="mt-6">
        <Insight typeId={type.id} summary={summarizeForInsight(recap)} fallback={fallbackInsight(type.id)} />
      </Tappable>
      <div className="flex-1" />
      <Tappable className="mt-6 flex flex-col gap-2">
        <ShareButton
          title="나의 2026 리캡"
          text={`나의 2026 리캡: ${type.name}\n${type.tagline}${top ? `\n올해 가장 많이 쓴 말은 '${top.word}'` : ""}\n콕콕에서 같이 한 해를 돌아봤어요`}
          className="h-12 w-full rounded-xl border-2 border-white text-[15px] font-bold"
        />
        <Link
          href={`/g/${code}/match`}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-white text-[15px] font-bold text-neutral-900"
        >
          같은 유형 찾기 →
        </Link>
      </Tappable>
    </div>,
  ];

  return <Story cards={cards} tone="dark" closeHref={`/g/${code}/hatch`} label="나의 2026 리캡" />;
}
