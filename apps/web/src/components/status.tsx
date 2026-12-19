import type { ReactNode } from "react";
import { GhostButton, Screen } from "./ui";

/** 불러오는 중이거나 실패했을 때의 화면 */
export function LoadStatus({ failed, reload }: { failed: boolean; reload: () => void }) {
  return (
    <Screen>
      <p role="status" className="mt-20 text-center text-neutral-500">
        {failed ? "불러오지 못했어요." : "불러오는 중이에요"}
      </p>
      {failed && <GhostButton onClick={reload}>다시 불러오기</GhostButton>}
    </Screen>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-neutral-100 p-4 text-center text-[14px] leading-relaxed text-neutral-600">{children}</p>;
}
