"use client";

// 12 회고 기록 목록
/* eslint-disable @next/next/no-img-element -- 친구가 올린 사진이라 크기와 주소를 미리 알 수 없다 */
import Link from "next/link";
import { useParams } from "next/navigation";
import { getRecords } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { PokeBadge, PushToggle } from "@/components/poke";
import { LoadStatus, Notice } from "@/components/status";
import { Screen } from "@/components/ui";

export default function RecordsPage() {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getRecords);
  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  return (
    <Screen>
      <h1 className="text-[22px] font-extrabold">회고 기록</h1>
      <PokeBadge />
      <PushToggle />
      {/* 유형과 리캡은 ③ 담당. 부화 결과 화면으로 이어만 둔다. */}
      <section className="flex flex-col divide-y-2 divide-neutral-200 rounded-xl border-2 border-neutral-200 px-3.5">
        {["내 유형", "모임 유형", "리캡"].map((label) => (
          <div key={label} className="flex items-center justify-between py-3 text-[14px]">
            <span className="font-bold">{label}</span>
            {data.hatched ? (
              <Link href={`/g/${code}/hatch`} className="underline">보러 가기</Link>
            ) : (
              <span className="text-neutral-500">12/24에 공개돼요</span>
            )}
          </div>
        ))}
      </section>
      {data.days.length === 0 && <Notice>아직 회고가 없어요.</Notice>}
      <ul className="flex flex-col gap-3">
        {data.days.map((d) => (
          <li key={d.day}>
            <Link href={`/g/${code}/records/${d.day}`} className="flex items-center gap-3 rounded-xl border-2 border-neutral-200 p-3.5">
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-semibold text-neutral-500">DAY {d.day} · {d.topic}</span>
                <span className="mt-1 block text-[15px] leading-snug">{d.preview ?? "내 답이 없어요"}</span>
                <span className="mt-1.5 block text-[12px] text-neutral-500">
                  {d.total}명 중 {d.answered}명 답함
                  {d.winners.length > 0 && ` · 다사다난 ${d.winners.join(", ")}`}
                </span>
              </span>
              {d.photo && <img src={d.photo} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <Link href={`/g/${code}`} className="text-center text-[13px] text-neutral-600 underline">홈으로</Link>
      <DemoPanel onChange={reload} />
    </Screen>
  );
}
