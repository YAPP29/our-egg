"use client";

// 체험 모임 안내: 예시 모임이라는 것을 알리고, 지금 할 일 한 가지만 보여 준다.
import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDemo, getVote, setDemoDay } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";

const action = "flex h-11 shrink-0 items-center justify-center rounded-xl bg-button px-4 text-[14px] font-bold text-white disabled:opacity-60";

export function DemoGuide({ code, day, myDone }: { code: string; day: number; myDone: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const [vote, demo] = await Promise.all([getVote(day), getDemo()]);
    return { voted: vote.voted, hatched: demo.hatched };
  }, [day]);
  const { data } = useLoad(load);

  async function goHatch() {
    setBusy(true);
    await setDemoDay("hatch");
    router.push(`/g/${code}/egg`);
  }

  let text = "오늘의 답을 직접 써 보세요.";
  let next = <Link href={`/g/${code}/day/${day}`} className={action}>답 쓰기</Link>;
  if (data?.hatched) {
    text = "알이 깨질 시간이에요.";
    next = <Link href={`/g/${code}/egg`} className={action}>알 깨러 가기</Link>;
  } else if (myDone && data && !data.voted) {
    text = "친구 답을 보고 투표해 보세요.";
    next = <Link href={`/g/${code}/day/${day}/answers`} className={action}>친구 답 보기</Link>;
  } else if (myDone && data?.voted) {
    text = "오늘 할 일을 마쳤어요. 부화 날로 넘어가 볼까요?";
    next = <button type="button" onClick={goHatch} disabled={busy} className={action}>{busy ? "넘어가는 중이에요" : "알 깨러 가기"}</button>;
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-brand-soft p-4" aria-label="체험 안내">
      <p className="break-keep text-[14px] font-bold text-navy">체험 모임이에요. 친구 세 명은 예시예요.</p>
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 break-keep text-[16px] font-medium">{text}</p>
        {next}
      </div>
    </section>
  );
}
