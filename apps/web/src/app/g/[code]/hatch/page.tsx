"use client";

// 11 부화 결과
import { useParams } from "next/navigation";
import { getType, judgeGroupType, judgeMemberType } from "@/lib/hatch";
import { getHatch } from "@/lib/hatch-api";
import { useLoad } from "@/lib/use-load";
import { DemoPanel } from "@/components/demo-panel";
import { LoadStatus } from "@/components/status";
import { HatchResult } from "./_components/hatch-result";

export default function HatchPage() {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getHatch);
  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  const groupType = getType(judgeGroupType(data.answers));
  const myType = getType(judgeMemberType(data.meId, data.answers));
  return (
    <>
      <HatchResult
        code={code}
        groupName={data.group.name}
        variant={data.group.eggVariant}
        groupType={{ name: groupType.name, tagline: groupType.tagline }}
        myType={{ name: myType.name, tagline: myType.tagline }}
      />
      <DemoPanel onChange={reload} />
    </>
  );
}
