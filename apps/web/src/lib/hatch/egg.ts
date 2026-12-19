// 알의 금과 부화 규칙. 화면(10 알 깨기)과 서버가 같은 함수를 쓴다.

/** 매일 회고하는 날 수. DAY 1~5, 그다음 날이 부화 날이다. */
export const SEASON_DAYS = 5;

/** 마지막 날 알을 몇 번 두드려야 깨지는지. */
export const TAPS_TO_HATCH = 5;

/** 시즌 마지막 날(부화 날). */
export const HATCH_DATE = "2026-12-24";

/** 하루 회고를 마칠 때마다 금 1줄. 최대 SEASON_DAYS줄. */
export function cracksFor(completedDays: number): number {
  return Math.max(0, Math.min(SEASON_DAYS, Math.floor(completedDays)));
}

/** 부화 날이 됐는지. date는 YYYY-MM-DD. */
export function isHatchDay(date: string, hatchDate: string = HATCH_DATE): boolean {
  return date >= hatchDate;
}

export interface TapState {
  taps: number;
  hatched: boolean;
  remaining: number;
}

/** 두드린 횟수로 지금 상태를 계산한다. 부화 날이 아니면 두드려도 깨지지 않는다. */
export function tapEgg(taps: number, onHatchDay: boolean): TapState {
  if (!onHatchDay) return { taps: 0, hatched: false, remaining: TAPS_TO_HATCH };
  const t = Math.max(0, Math.min(TAPS_TO_HATCH, Math.floor(taps)));
  return { taps: t, hatched: t >= TAPS_TO_HATCH, remaining: TAPS_TO_HATCH - t };
}
