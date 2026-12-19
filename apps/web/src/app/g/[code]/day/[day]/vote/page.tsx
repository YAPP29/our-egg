"use client";

// 08 하루의 끝 · 투표
import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { castVote, getVote } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { PokeButton } from "@/components/poke";
import { LoadStatus, Notice } from "@/components/status";
import { ErrorText, Header, PrimaryButton, Screen } from "@/components/ui";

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
      <Header title="하루의 끝" back={base} right={`DAY ${day}`} />
      <div className="relative mb-2.5 mt-4">
        <p className="text-[12px] font-bold">오늘의 마무리 투표</p>
        <h1 className="mt-5 text-[28px] font-bold leading-9">
          올해 우리 중 가장
          <br />
          다사다난했던 사람은?
        </h1>
        <Image src="/design/fox.webp" alt="" width={82} height={82} className="absolute -top-5 right-1.5" />
      </div>
      {data.lock ? (
        <>
          <Notice>{LOCK_MESSAGE[data.lock]}</Notice>
          {data.lock === "no-answer" && (
            <Link href={`${base}/day/${day}`} className="text-center text-[16px] font-bold text-brand">답하기</Link>
          )}
        </>
      ) : (
        <fieldset disabled={data.voted} className="flex min-w-0 flex-col gap-4">
          <legend className="sr-only">투표할 친구</legend>
          {data.candidates.map((c) => (
            <div
              key={c.id}
              className="group flex items-center gap-3 rounded-2xl border border-line bg-white pr-[18px] has-checked:border-selected has-checked:bg-selected has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-brand"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer flex-col gap-3.5 py-6 pl-[18px]">
                <input
                  type="radio"
                  name="target"
                  value={c.id}
                  checked={target === c.id}
                  onChange={() => setTarget(c.id)}
                  className="sr-only"
                />
                <span className="text-[16px] font-bold">
                  {c.name}
                  {target === c.id && " ✓ 선택"}
                </span>
                <span className="text-[16px] leading-snug text-sub group-has-checked:text-selected-sub">{c.preview ?? "아직 답하지 않았어요."}</span>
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
        !data.lock && <PrimaryButton onClick={submit} disabled={!target || busy}>{busy ? "투표하는 중이에요" : "투표하고 결과 보기"}</PrimaryButton>
      )}
      <DemoPanel onChange={reload} />
    </Screen>
  );
}
