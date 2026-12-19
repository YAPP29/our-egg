"use client";

// 09 결과 카드 · 사진
/* eslint-disable @next/next/no-img-element -- 친구가 올린 사진이라 크기와 주소를 미리 알 수 없다 */
import { useCallback, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getResult } from "@/lib/daily-api";
import type { VoteResult } from "@/lib/store";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { LoadStatus, Notice } from "@/components/status";
import { PrimaryButton, Screen } from "@/components/ui";
import { VoteBars } from "@/components/vote-bars";
import { drawResultImage } from "../_components/result-image";

export default function ResultPage() {
  const params = useParams<{ code: string; day: string }>();
  const day = Number(params.day);
  const base = `/g/${params.code}`;
  const { data: result, failed, reload } = useLoad(useCallback(() => getResult(day), [day]));

  if (result === undefined) return <LoadStatus failed={failed} reload={reload} />;

  return (
    <Screen>
      <p className="text-[13px] font-semibold text-neutral-500">DAY {day} · 투표 결과</p>
      {result ? (
        <ResultCard day={day} result={result} />
      ) : (
        <>
          <Notice>투표하면 결과가 열려요.</Notice>
          <Link href={`${base}/day/${day}/vote`} className="text-center text-[14px] font-bold underline">투표하러 가기</Link>
        </>
      )}
      <div className="flex-1" />
      {result && <ShareButton day={day} result={result} />}
      <Link href={`${base}/records`} className="text-center text-[13px] text-neutral-600 underline">회고 기록 보기</Link>
      <Link href={base} className="text-center text-[13px] text-neutral-600 underline">홈으로</Link>
      <DemoPanel onChange={reload} />
    </Screen>
  );
}

function ResultCard({ day, result }: { day: number; result: VoteResult }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border-2 border-neutral-900 p-4">
      <div>
        <p className="text-[13px] font-semibold text-neutral-600">가장 다사다난했을 것 같은 사람</p>
        <h1 className="text-[26px] font-extrabold">{result.winners.join(", ")}</h1>
      </div>
      {result.topAnswer?.photo && (
        <img src={result.topAnswer.photo} alt={`${result.bars[0].name}님이 DAY ${day}에 올린 사진`} className="aspect-4/3 w-full rounded-xl object-cover" />
      )}
      {result.topAnswer && <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{result.topAnswer.text}</p>}
      {result.friendPhotos.length > 0 && (
        <ul className="grid grid-cols-4 gap-2">
          {result.friendPhotos.slice(0, 4).map((f) => (
            <li key={f.name}>
              <img src={f.photo} alt={`${f.name}님이 올린 사진`} className="aspect-square w-full rounded-lg object-cover" />
              <p className="mt-1 truncate text-center text-[12px] text-neutral-600">{f.name}</p>
            </li>
          ))}
        </ul>
      )}
      <VoteBars bars={result.bars} />
      <p className="text-[13px] text-neutral-500">{result.total}명 중 {result.voted}명 투표함</p>
    </article>
  );
}

function ShareButton({ day, result }: { day: number; result: VoteResult }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    setMessage("");
    try {
      const file = await drawResultImage(day, result);
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else {
        const url = URL.createObjectURL(file);
        Object.assign(document.createElement("a"), { href: url, download: file.name }).click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage("이미지를 저장했어요. 인스타 스토리에 올려 보세요.");
      }
    } catch (error) {
      // 공유 창을 그냥 닫은 건 실패가 아니다
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setMessage("공유하지 못했어요. 다시 눌러 주세요.");
    }
    setBusy(false);
  }

  return (
    <>
      <p role="status" className="text-center text-[13px] text-neutral-600">{message}</p>
      <PrimaryButton onClick={share} disabled={busy}>{busy ? "카드를 만드는 중이에요" : "인스타 스토리에 공유"}</PrimaryButton>
    </>
  );
}
