// 체험 모임: 더미 친구가 들어 있어서 혼자서도 알 깨기와 리캡까지 가 볼 수 있는 모임.
// 스키마를 바꾸지 않으려고 초대 코드 앞머리로 구분한다. 판정은 이 함수 하나만 쓴다.
export const DEMO_CODE_PREFIX = "try";
export const GUEST_PREFIX = "guest_";
export const BOT_PREFIX = "bot_";

export function isDemoCode(code: string | null | undefined): boolean {
  return !!code && code.startsWith(DEMO_CODE_PREFIX);
}

export type GuideStep = "loading" | "write" | "vote" | "finish" | "hatch";

/** 안내 띠에 보여 줄 다음 할 일. 아직 못 읽은 값이 있으면 틀린 안내 대신 loading을 돌려준다. */
export function guideStep({ myDone, voted, hatched }: { myDone: boolean | null; voted?: boolean; hatched?: boolean }): GuideStep {
  if (myDone === null || voted === undefined || hatched === undefined) return "loading";
  if (hatched) return "hatch";
  if (!myDone) return "write";
  return voted ? "finish" : "vote";
}
