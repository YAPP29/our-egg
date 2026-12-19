import type { ReactNode } from "react";
import { GhostButton, Screen } from "./ui";

/** 불러오는 중이거나 실패했을 때의 화면 */
export function LoadStatus({ failed, reload }: { failed: boolean; reload: () => void }) {
  return (
    <Screen>
      <p role="status" className="mt-20 text-center text-[16px] text-sub">
        {failed ? "불러오지 못했어요." : "불러오는 중이에요"}
      </p>
      {failed && <GhostButton onClick={reload}>다시 불러오기</GhostButton>}
    </Screen>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="break-keep rounded-2xl bg-white p-5 text-center text-[16px] leading-relaxed text-sub">{children}</p>;
}
