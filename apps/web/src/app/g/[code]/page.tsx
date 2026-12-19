"use client";

// 04 홈 · 회고 지도: 오늘 질문, 친구 답 현황, 날짜 길, 우리 모임 알
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import { currentDay } from "@/lib/day";
import type { FriendRow } from "@/lib/types";
import { LAST_DAY, TOPICS } from "@/data/questions";
import { LoadStatus } from "@/components/status";
import { Screen } from "@/components/ui";

export default function GroupHomePage() {
  const { code } = useParams<{ code: string }>();
  const user = useUser();
  const router = useRouter();
  const { group, missing, failed, reload } = useGroup(code, user);
  const [rows, setRows] = useState<FriendRow[]>([]);
  const [doneDays, setDoneDays] = useState<number[]>([]);

  const day = group ? currentDay(group) : 0;

  useEffect(() => {
    if (group && !group.started_at) router.replace(`/g/${code}/lobby`);
  }, [group, code, router]);

  useEffect(() => {
    if (!group || !user || day < 1) return;
    supabase.rpc("friend_answers", { p_group: group.id, p_day: day }).then(({ data }) => data && setRows(data as FriendRow[]));
    // 3단계를 모두 쓴 날이 '마친 날'이다
    supabase.from("answers").select("day").eq("group_id", group.id).eq("user_id", user.id).then(({ data }) => {
      const count: Record<number, number> = {};
      (data ?? []).forEach((a) => (count[a.day] = (count[a.day] ?? 0) + 1));
      setDoneDays(Object.keys(count).map(Number).filter((d) => count[d] >= 3));
    });
  }, [group, user, day]);

  if (missing) return <Screen><p className="mt-20 text-center text-neutral-600">없는 모임이에요.</p></Screen>;
  if (!group || day < 1) return <LoadStatus failed={failed} reload={reload} />;

  const myDone = doneDays.includes(day);
  const doneCount = rows.filter((r) => r.done).length;
  const waiting = rows.filter((r) => !r.done && !r.is_me);
  const stops = Array.from({ length: LAST_DAY }, (_, i) => i + 1);

  return (
    <Screen>
      <div className="flex items-center gap-2">
        <span className="rounded-full border-2 border-neutral-900 px-3 py-1 text-[13px] font-bold">금 {doneDays.length}줄</span>
        <span className="rounded-full border-2 border-neutral-900 px-3 py-1 text-[13px] font-bold">부화 D-{LAST_DAY + 1 - day}</span>
        <span className="flex-1 truncate text-right text-[13px] text-neutral-500">{group.name}</span>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl bg-neutral-900 p-4 text-white">
        <p className="text-[12px] font-semibold text-neutral-300">연말 회고 · DAY {day}</p>
        <h1 className="text-[19px] font-extrabold">{TOPICS[day]}은?</h1>
        <div className="flex gap-2">
          <Link href={`/g/${code}/day/${day}`} className="flex h-11 flex-1 items-center justify-center rounded-lg bg-white text-[14px] font-bold text-neutral-900">
            {myDone ? "내 답 고치기" : "답하기"}
          </Link>
          <Link href={`/g/${code}/day/${day}/answers`} className="flex h-11 flex-1 items-center justify-center rounded-lg border-2 border-white text-[14px] font-bold">
            {myDone ? "친구 답 보기" : "친구 답 (잠김)"}
          </Link>
        </div>
      </section>

      <section className="rounded-xl border-2 border-neutral-200 p-3.5">
        <p className="text-[14px] font-bold">{rows.length}명 중 {doneCount}명 답함</p>
        {waiting.length > 0 && (
          <p className="mt-1 text-[13px] text-neutral-600">아직 안 쓴 친구: {waiting.map((r) => r.nickname).join(", ")}</p>
        )}
        {/* 콕 찌르기는 ② 담당. 자리만 둔다. */}
      </section>

      <section className="relative flex flex-col gap-5 py-2" aria-label="회고 지도">
        {stops.map((d, i) => {
          const done = doneDays.includes(d);
          const today = d === day;
          const locked = d > day;
          return (
            <div key={d} className={`flex items-center gap-3 ${i % 2 ? "ml-24" : "ml-6"}`}>
              <Link
                href={locked ? "#" : `/g/${code}/day/${d}${done ? "/answers" : ""}`}
                aria-disabled={locked}
                className={`flex h-16 w-16 items-center justify-center rounded-full border-b-4 text-[15px] font-extrabold ${
                  done ? "border-neutral-700 bg-neutral-900 text-white"
                  : today ? "border-neutral-500 bg-neutral-600 text-white ring-4 ring-neutral-300"
                  : "border-neutral-300 bg-neutral-200 text-neutral-400"
                }`}
              >
                {done ? "✓" : `D${d}`}
              </Link>
              {today && <span className="rounded-lg border-2 border-neutral-900 px-2.5 py-1 text-[12px] font-bold">오늘 · {done ? "완료" : "시작!"}</span>}
            </div>
          );
        })}
        <div className="ml-6 flex items-center gap-3">
          {/* 알 깨기 인터랙션은 정적 페이지(public/hatch.html)다 */}
          <a href="/hatch.html" aria-label="알 두드려 보기" className="flex h-20 w-16 items-center justify-center rounded-[50%] border-b-4 border-neutral-400 bg-neutral-300 text-[13px] font-extrabold">12/24</a>
          <span className="text-[13px] text-neutral-600">우리 모임 알 {group.egg_kind}번 · 금 {doneDays.length}줄</span>
        </div>
      </section>
      <Link href={`/g/${code}/records`} className="text-center text-[13px] text-neutral-600 underline">회고 기록 보기</Link>
    </Screen>
  );
}
