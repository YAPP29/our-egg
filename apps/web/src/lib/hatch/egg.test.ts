import { describe, expect, it } from "./test-kit";
import { cracksFor, isHatchDay, tapEgg, TAPS_TO_HATCH } from "./egg";

describe("알", () => {
  it("하루 회고마다 금 1줄, 최대 5줄", () => {
    expect(cracksFor(0)).toBe(0);
    expect(cracksFor(3)).toBe(3);
    expect(cracksFor(9)).toBe(5);
  });

  it("부화 날 전에는 두드려도 안 깨진다", () => {
    expect(isHatchDay("2026-12-23")).toBe(false);
    expect(tapEgg(10, false).hatched).toBe(false);
  });

  it("부화 날에는 정해진 횟수만큼 두드리면 깨진다", () => {
    expect(isHatchDay("2026-12-24")).toBe(true);
    expect(tapEgg(TAPS_TO_HATCH - 1, true)).toEqual({ taps: TAPS_TO_HATCH - 1, hatched: false, remaining: 1 });
    expect(tapEgg(TAPS_TO_HATCH, true).hatched).toBe(true);
  });
});
