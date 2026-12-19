"use client";

// 12 회고 기록 목록
import Link from "next/link";
import { useParams } from "next/navigation";
import { getRecords } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { PokeBadge, PushToggle } from "@/components/poke";
import { LoadStatus, Notice } from "@/components/status";
import { cardClass, Header, Screen } from "@/components/ui";

export default function RecordsPage() {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getRecords);
  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  // 유형과 리캡은 ③ 담당. 부화 결과 화면으로 이어만 둔다.
  const hatch = `/g/${code}/hatch`;
  const recap = "flex h-20 items-center justify-center rounded-xl text-center text-[16px] font-bold";

  return (
    <Screen>
      <Header title="회고 기록" back={`/g/${code}`} />
      <h1 className="mt-5 text-[28px] font-bold leading-tight">우리 모임의 기록</h1>
      <PokeBadge />
      <PushToggle />
      <dl className="mt-2 flex flex-col gap-4 text-[16px]">
        {["나의 유형", "모임 유형"].map((label) => (
          <div key={label} className="flex">
            <dt className="w-29 shrink-0">{label}</dt>
            <dd className="font-bold">
              {data.hatched ? <Link href={hatch} className="underline underline-offset-4">보러 가기</Link> : "12/24에 공개돼요"}
            </dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-5 text-[20px] font-bold">우리의 2026 리캡</h2>
      <div className="grid grid-cols-2 gap-3">
        {data.hatched ? (
          <>
            <Link href={hatch} className={`${recap} bg-button text-white`}>개인 리캡 · 5장</Link>
            <Link href={hatch} className={`${recap} bg-brand-soft`}>그룹 리캡 · 5장</Link>
          </>
        ) : (
          <p className={`${recap} col-span-2 bg-brand-soft text-sub`}>12/24에 공개돼요</p>
        )}
      </div>

      <h2 className="mt-8 text-[20px] font-bold">날짜별 회고</h2>
      {data.days.length === 0 && <Notice>아직 회고가 없어요.</Notice>}
      <ul className="flex flex-col gap-4">
        {data.days.map((d) => (
          <li key={d.day}>
            <Link href={`/g/${code}/records/${d.day}`} className={`${cardClass} flex flex-col gap-3`}>
              <span className="text-[12px] font-bold text-brand">12월 {18 + d.day}일 DAY {d.day}</span>
              <span className="text-[16px] font-semibold">{d.topic}</span>
            </Link>
          </li>
        ))}
      </ul>
      <DemoPanel onChange={reload} />
    </Screen>
  );
}
