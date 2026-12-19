"use client";

// 13 회고 상세
/* eslint-disable @next/next/no-img-element -- 친구가 올린 사진이라 크기와 주소를 미리 알 수 없다 */
import { useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { STEP_LABELS } from "@/data/questions";
import { getRecord } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { LoadStatus, Notice } from "@/components/status";
import { Screen } from "@/components/ui";
import { VoteBars } from "@/components/vote-bars";

type Body = { steps: string[]; photo: string | null };

function AnswerBody({ answer, name }: { answer: Body; name: string }) {
  return (
    <>
      {answer.photo && <img src={answer.photo} alt={`${name} 올린 사진`} className="aspect-4/3 w-full rounded-lg object-cover" />}
      {answer.steps.map((body, i) => (
        <div key={i}>
          <p className="text-[12px] font-bold text-neutral-500">{STEP_LABELS[i]}</p>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{body}</p>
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

  const back = <Link href={`/g/${params.code}/records`} className="text-center text-[13px] text-neutral-600 underline">회고 기록으로</Link>;
  if (!data) return <Screen><Notice>아직 열리지 않은 날이에요.</Notice>{back}</Screen>;

  const box = "flex flex-col gap-2.5 rounded-xl border-2 p-3.5";
  return (
    <Screen>
      <div>
        <p className="text-[13px] font-semibold text-neutral-500">DAY {data.day}</p>
        <h1 className="text-[22px] font-extrabold leading-snug">{data.topic}</h1>
      </div>

      <h2 className="text-[14px] font-bold">내 답</h2>
      {data.mine ? (
        <div className={`${box} border-neutral-900`}><AnswerBody answer={data.mine} name="내가" /></div>
      ) : (
        <Notice>이날은 답을 쓰지 않았어요. 내 답을 쓰면 친구 답이 보여요.</Notice>
      )}

      <h2 className="mt-2 text-[14px] font-bold">친구 답</h2>
      <ul className="flex flex-col gap-3">
        {data.friends.map((f) => (
          <li key={f.id} className={`${box} border-neutral-200`}>
            <p className="text-[14px] font-bold">{f.name}</p>
            {f.answer ? (
              <AnswerBody answer={f.answer} name={`${f.name}님이`} />
            ) : f.answered ? (
              <div role="img" aria-label="가려진 답" className="flex flex-col gap-1.5">
                <span className="h-3 rounded bg-neutral-200" />
                <span className="h-3 w-4/5 rounded bg-neutral-200" />
                {f.hasPhoto && <span className="flex h-16 items-center justify-center rounded-lg bg-neutral-100 text-[12px] text-neutral-500">사진 가려짐</span>}
              </div>
            ) : (
              <p className="text-[14px] text-neutral-600">답을 쓰지 않았어요</p>
            )}
          </li>
        ))}
      </ul>

      <h2 className="mt-2 text-[14px] font-bold">투표 결과</h2>
      {data.result ? (
        <div className={`${box} border-neutral-200`}>
          <p className="text-[14px]">가장 다사다난했을 것 같은 사람은 <b>{data.result.winners.join(", ")}</b></p>
          <VoteBars bars={data.result.bars} />
        </div>
      ) : (
        <Notice>아직 볼 수 있는 투표 결과가 없어요.</Notice>
      )}
      <div className="flex-1" />
      {back}
      <DemoPanel onChange={reload} />
    </Screen>
  );
}
