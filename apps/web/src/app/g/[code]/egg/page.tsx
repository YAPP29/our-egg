"use client";

// 10 알 깨기
import { useParams } from "next/navigation";
import { cracksFor } from "@/lib/hatch";
import { getHatch } from "@/lib/hatch-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { LoadStatus } from "@/components/status";
import { EggTapper } from "./_components/egg-tapper";

export default function EggPage() {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getHatch);
  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  // 회고를 마친 날 수 = 내가 답한 날 수
  const completedDays = new Set(data.answers.filter((a) => a.memberId === data.meId).map((a) => a.day)).size;
  return (
    <>
      <EggTapper code={code} variant={data.group.eggVariant} cracks={cracksFor(completedDays)} hatchDay={data.hatched} />
      <DemoPanel onChange={reload} />
    </>
  );
}
