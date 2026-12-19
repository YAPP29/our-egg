"use client";

// 리캡 화면(14~17)이 같이 쓰는 데이터 불러오기. 불러오는 중·실패·부화 전을 여기서 걸러 낸다.
import type { ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLoad } from "@/lib/use-load";
import { getHatch, type HatchData } from "@/lib/hatch-api";
import { LoadStatus, Notice } from "@/components/status";
import { Screen } from "@/components/ui";

export function RecapGate({ children }: { children: (data: HatchData, code: string) => ReactNode }) {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getHatch);

  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  if (!data.hatched) {
    return (
      <Screen>
        <div className="mt-20 flex flex-col gap-3">
          <Notice>12/24 알이 깨지면 열려요</Notice>
          <Link href={`/g/${code}/egg`} className="py-2 text-center text-[13px] text-neutral-500 underline">
            알 보러 가기
          </Link>
        </div>
      </Screen>
    );
  }

  return <>{children(data, code)}</>;
}

/** 리캡을 만들 답이 없을 때 */
export function EmptyRecap({ title, body, href }: { title: string; body: string; href: string }) {
  return (
    <Screen>
      <div className="mt-20 flex flex-col items-center gap-3 text-center">
        <p className="text-[20px] font-extrabold text-neutral-900">{title}</p>
        <p className="text-[14px] text-neutral-500">{body}</p>
        <Link href={href} className="mt-4 rounded-xl bg-neutral-900 px-5 py-3 text-[15px] font-bold text-white">
          홈으로
        </Link>
      </div>
    </Screen>
  );
}
