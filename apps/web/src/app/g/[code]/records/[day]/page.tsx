"use client";

// 13 회고 상세
/* eslint-disable @next/next/no-img-element -- 친구가 올린 사진이라 크기와 주소를 미리 알 수 없다 */
import { useCallback } from "react";
import { useParams } from "next/navigation";
import { STEP_LABELS } from "@/data/questions";
import { getRecord } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { LoadStatus, Notice } from "@/components/status";
import { cardClass, Header, Screen } from "@/components/ui";

type Body = { steps: string[]; photo: string | null };

function AnswerBody({ answer, name }: { answer: Body; name: string }) {
  return (
    <>
      {answer.photo && <img src={answer.photo} alt={`${name} 올린 사진`} className="aspect-video w-full rounded-lg object-cover" />}
      {answer.steps.map((body, i) => (
        <div key={i}>
          <p className="text-[12px] font-bold text-brand">{STEP_LABELS[i]}</p>
          <p className="whitespace-pre-wrap break-words text-[16px] leading-relaxed">{body}</p>
        </div>
      ))}
    </>
  );
}

export default function RecordPage() {
  const params = useParams<{ code: string; day: string }>();
  const day = Number(params.day);
  const { data, failed, reload } = useLoad(useCallback(() => getRecord(day), [day]));
  if (data === undefined) return <LoadStatus failed={failed} reload={reload} />;

  const header = <Header title="회고 상세" back={`/g/${params.code}/records`} />;
  if (!data) return <Screen>{header}<Notice>아직 열리지 않은 날이에요.</Notice></Screen>;

  return (
    <Screen>
      {header}
      <div className="mb-2 mt-3">
        <p className="text-[12px] font-bold">12월 {18 + data.day}일 DAY {data.day}</p>
        <h1 className="mt-3 break-keep text-[28px] font-bold leading-tight">{data.topic}</h1>
      </div>

      {data.mine ? (
        <div className="flex flex-col gap-4 rounded-2xl bg-white p-4">
          <h2 className="text-[16px] font-bold">내 답</h2>
          <AnswerBody answer={data.mine} name="내가" />
        </div>
      ) : (
        <Notice>이날은 답을 쓰지 않았어요. 내 답을 쓰면 친구 답이 보여요.</Notice>
      )}

      <h2 className="mt-4 text-[20px] font-bold">친구들의 답</h2>
      <ul className="flex flex-col gap-3">
        {data.friends.map((f) => (
          <li key={f.id} className={`${cardClass} flex flex-col gap-2`}>
            <p className="text-[16px] font-bold">{f.name}</p>
            {f.answer ? (
              <div className="flex flex-col gap-2.5 text-sub"><AnswerBody answer={f.answer} name={`${f.name}님이`} /></div>
            ) : f.answered ? (
              <div role="img" aria-label="가려진 답" className="flex flex-col gap-2 text-[16px] text-trail-soft">
                <span className="truncate">●●●●●●●●●●●●</span>
                {f.hasPhoto && <span className="text-sub">사진 1장이 숨겨져 있어요</span>}
              </div>
            ) : (
              <p className="text-[16px] text-sub">답을 쓰지 않았어요</p>
            )}
          </li>
        ))}
      </ul>

      {data.result ? (
        <p className="mt-4 break-keep text-center text-[16px] font-bold text-brand">
          마무리 투표 · 다사다난상 {data.result.winners.join(", ")} {data.result.bars[0].count}표
        </p>
      ) : (
        <Notice>아직 볼 수 있는 투표 결과가 없어요.</Notice>
      )}
      <DemoPanel onChange={reload} />
    </Screen>
  );
}
