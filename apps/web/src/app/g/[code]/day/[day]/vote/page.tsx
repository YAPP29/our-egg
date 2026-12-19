"use client";

// 08 하루의 끝 · 투표
import { useCallback, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { castVote, getVote } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { PokeButton } from "@/components/poke";
import { LoadStatus, Notice } from "@/components/status";
import { ErrorText, PrimaryButton, Screen } from "@/components/ui";

const LOCK_MESSAGE = {
  closed: "오늘의 투표가 아니에요.",
  "few-members": "친구가 세 명 이상 모이면 투표가 열려요.",
  "no-answer": "오늘 회고를 먼저 써야 투표할 수 있어요.",
};

export default function VotePage() {
  const params = useParams<{ code: string; day: string }>();
  const day = Number(params.day);
  const base = `/g/${params.code}`;
  const router = useRouter();
  const { data, failed, reload } = useLoad(useCallback(() => getVote(day), [day]));
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  async function submit() {
    setBusy(true);
    setError("");
    const message = await castVote(day, target).catch(() => "투표하지 못했어요. 다시 눌러 주세요.");
    setBusy(false);
    if (message) setError(message);
    else router.push(`${base}/day/${day}/result`);
  }

  return (
    <Screen>
      <p className="text-[13px] font-semibold text-neutral-500">DAY {day} · 하루의 끝</p>
      <h1 className="text-[22px] font-extrabold leading-snug">가장 다사다난했을 것 같은 사람은?</h1>
      {data.lock ? (
        <>
          <Notice>{LOCK_MESSAGE[data.lock]}</Notice>
          {data.lock === "no-answer" && (
            <Link href={`${base}/day/${day}`} className="text-center text-[14px] font-bold underline">답하기</Link>
          )}
        </>
      ) : (
        <fieldset disabled={data.voted} className="flex flex-col gap-3">
          <legend className="sr-only">투표할 친구</legend>
          {data.candidates.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-xl border-2 border-neutral-200 p-3.5 has-checked:border-neutral-900">
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name="target"
                  value={c.id}
                  checked={target === c.id}
                  onChange={() => setTarget(c.id)}
                  className="h-5 w-5 shrink-0 accent-neutral-900"
                />
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold">{c.name}</span>
                  <span className="block text-[14px] leading-snug text-neutral-600">{c.preview ?? "아직 안 답했어요"}</span>
                </span>
              </label>
              {!c.preview && <PokeButton toId={c.id} name={c.name} left={c.pokesLeft} />}
            </div>
          ))}
        </fieldset>
      )}
      <div className="flex-1" />
      <ErrorText>{error}</ErrorText>
      {data.voted ? (
        <PrimaryButton onClick={() => router.push(`${base}/day/${day}/result`)}>결과 보기</PrimaryButton>
      ) : (
        !data.lock && <PrimaryButton onClick={submit} disabled={!target || busy}>{busy ? "투표하는 중이에요" : "투표하기"}</PrimaryButton>
      )}
      <Link href={base} className="text-center text-[13px] text-neutral-600 underline">홈으로</Link>
      <DemoPanel onChange={reload} />
    </Screen>
  );
}
