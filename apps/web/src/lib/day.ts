import { LAST_DAY } from "@/data/questions";
import type { Group } from "./types";

// 오늘이 며칠째인지. 시작 전이면 0. 시연용 날짜 넘기기는 day_offset으로 더한다.
export function currentDay(group: Pick<Group, "started_at" | "day_offset">, now = Date.now()): number {
  if (!group.started_at) return 0;
  const passed = Math.floor((now - new Date(group.started_at).getTime()) / 86_400_000);
  return Math.min(LAST_DAY, passed + 1 + group.day_offset);
}
