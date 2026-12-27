"use server";

// ③ 화면(10·11·14~18)이 데이터를 읽는 유일한 통로. Supabase를 붙일 때 이 안쪽만 바꾼다.
import { LAST_DAY, TOPICS } from "@/data/questions";
import type { DayAnswer, DayTopic, DayVote, Group } from "./hatch";
import { getSnapshot } from "./store";

export async function getHatch() {
  const s = await getSnapshot();
  // 알은 회고를 시작할 때 1~3 중 하나로 배정된다
  const variants = ["tomato", "pine", "butter"] as const;
  const group: Group = {
    id: s.group.id,
    name: s.group.name,
    ownerId: s.group.hostId,
    eggVariant: variants[(s.group.eggKind ?? 1) - 1] ?? "tomato",
    members: s.members.map((m) => ({ id: m.id, nickname: m.name })),
    startedOn: (s.group.startedAt ?? new Date().toISOString()).slice(0, 10),
  };
  const answers: DayAnswer[] = s.answers
    .filter((a) => a.day <= s.day)
    .map((a) => ({
      memberId: a.memberId,
      day: a.day,
      happened: a.steps[0],
      reflect: a.steps[1],
      carryOn: a.steps[2],
      photoUrl: a.photo ?? undefined,
      pats: a.pats,
    }));
  const votes: DayVote[] = s.votes.filter((v) => v.day <= s.day);
  const topics: DayTopic[] = Array.from({ length: LAST_DAY }, (_, i) => ({
    day: i + 1,
    title: TOPICS[i + 1],
    question: TOPICS[i + 1],
  }));
  return { meId: s.me.id, day: s.day, hatched: s.hatched, group, answers, votes, topics };
}
export type HatchData = Awaited<ReturnType<typeof getHatch>>;
