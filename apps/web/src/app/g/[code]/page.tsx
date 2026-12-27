"use client";

// 04 홈 · 회고 지도: 오늘 질문, 친구 답 현황, 날짜 길, 우리 모임 알
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import { currentDay } from "@/lib/day";
import { isDemoCode } from "@/lib/demo";
import type { FriendRow } from "@/lib/types";
import { LAST_DAY, TOPICS } from "@/data/questions";
import { LoadStatus } from "@/components/status";
import { Header, Screen, cardClass } from "@/components/ui";
import { DemoGuide } from "./_components/demo-guide";

// 피그마 04의 길. 350 x 404 칸 안의 좌표이고, 폭이 좁아지면 가로만 줄어든다.
const STOPS = [
  { x: 239, y: 34 },
  { x: 289, y: 123 },
  { x: 292, y: 224 },
  { x: 253, y: 309 },
  { x: 183, y: 382 },
];
const TRAILS = ["M239 34Q278 70 289 123", "M289 123Q299 173 292 224", "M292 224Q281 268 253 309", "M253 309Q226 349 183 382"];

export default function GroupHomePage() {
  const { code } = useParams<{ code: string }>();
  const user = useUser();
  const router = useRouter();
  const { group, missing, failed, reload } = useGroup(code, user);
  const [rows, setRows] = useState<FriendRow[]>([]);
  // 아직 못 읽었으면 null. 체험 안내가 '안 썼다'와 구분해야 한다.
  const [loadedDays, setLoadedDays] = useState<number[] | null>(null);
  const doneDays = loadedDays ?? [];

  const day = group ? currentDay(group) : 0;

  useEffect(() => {
    if (group && !group.started_at) router.replace(`/g/${code}/lobby`);
  }, [group, code, router]);

  useEffect(() => {
    if (!group || !user || day < 1) return;
    supabase.rpc("friend_answers", { p_group: group.id, p_day: day }).then(({ data }) => data && setRows(data as FriendRow[]));
    // 3단계를 모두 쓴 날이 '마친 날'이다
    supabase.from("answers").select("day").eq("group_id", group.id).eq("user_id", user.id).then(({ data }) => {
      if (!data) return;
      const count: Record<number, number> = {};
      data.forEach((a) => (count[a.day] = (count[a.day] ?? 0) + 1));
      setLoadedDays(Object.keys(count).map(Number).filter((d) => count[d] >= 3));
    });
  }, [group, user, day]);

  if (missing) return <Screen><p className="mt-20 text-center text-sub">없는 모임이에요.</p></Screen>;
  if (!group || day < 1) return <LoadStatus failed={failed} reload={reload} />;

  const myDone = doneDays.includes(day);
  const doneCount = rows.filter((r) => r.done).length;
  const waiting = rows.filter((r) => !r.done && !r.is_me);
  // '내년의 나에게'처럼 조사가 이미 붙은 주제에는 '은?'을 붙이지 않는다
  const title = TOPICS[day].endsWith("에게") ? TOPICS[day] : `${TOPICS[day]}은?`;
  const button = "flex h-[52px] flex-1 items-center justify-center rounded-xl text-[16px] font-bold";

  return (
    <Screen>
      <Header title={group.name} right={<Link href={`/g/${code}/records`}>기록 보기</Link>} />
      {isDemoCode(code) && <DemoGuide code={code} day={day} myDone={loadedDays && myDone} />}

      <section className="mt-4 flex flex-col gap-2">
        <div className="flex justify-between text-[12px] font-bold text-navy">
          <p>DAY {day} · 연말 회고</p>
          <p>부화까지 {LAST_DAY + 1 - day}일</p>
        </div>
        <h1 className="break-keep text-[28px] font-bold leading-snug">{title}</h1>
        <div className="mt-3 flex gap-3.5">
          <Link href={`/g/${code}/day/${day}`} className={`${button} bg-button text-white`}>
            {myDone ? "내 답 고치기" : "답하기"}
          </Link>
          <Link href={`/g/${code}/day/${day}/answers`} className={`${button} bg-white text-brand`}>
            {myDone ? "친구 답 보기" : "친구 답 (잠김)"}
          </Link>
        </div>
      </section>

      <section className="relative h-[404px]" aria-label="회고 지도">
        <svg viewBox="0 0 350 404" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="0 12" aria-hidden>
          {TRAILS.map((d, i) => (
            <path key={d} d={d} vectorEffect="non-scaling-stroke" className={i + 1 < day ? "stroke-trail" : "stroke-trail-soft"} />
          ))}
        </svg>

        <div className="absolute left-[24%] top-[61px] flex w-[202px] -translate-x-1/2 flex-col items-center">
          {/* 10 알 깨기 화면(③)으로 간다 */}
          <Link href={`/g/${code}/egg`} aria-label="우리 모임 알 보기">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={doneDays.length ? "/design/home-egg-20.webp" : "/design/egg-snow.webp"} alt="" className="h-[202px] w-[202px] object-contain" />
          </Link>
          <p className="text-[20px] font-bold">우리 모임의 알</p>
          <p className="text-[16px] text-sub">회고 {doneDays.length}일 완료</p>
        </div>

        {STOPS.map(({ x, y }, i) => {
          const d = i + 1;
          const done = doneDays.includes(d);
          const today = d === day;
          const locked = d > day;
          return (
            <div key={d} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(x / 350) * 100}%`, top: y }}>
              <Link
                href={locked ? "#" : `/g/${code}/day/${d}${done ? "/answers" : ""}`}
                aria-disabled={locked}
                aria-label={`DAY ${d}${done ? " 완료" : today ? " 오늘" : locked ? " 잠김" : ""}`}
                className={`flex items-center justify-center rounded-full font-bold ${
                  today ? "h-[72px] w-[72px] bg-step text-[20px] text-white" : "h-14 w-14 bg-white text-[16px] shadow-soft"
                }`}
              >
                {done ? "✓" : today ? "▶" : d}
              </Link>
              {today && (
                <span className="absolute right-full top-1/2 mr-3 flex h-9 w-16 -translate-y-1/2 items-center justify-center rounded-xl bg-white text-[16px] font-bold text-navy">
                  오늘
                </span>
              )}
            </div>
          );
        })}
      </section>
      <p className="pl-[4%] text-center text-[12px] font-bold text-brand">12월 24일 · 부화</p>

      <section className={`${cardClass} flex flex-col gap-1`}>
        <p className="text-[20px] font-bold">{rows.length}명 중 {doneCount}명이 답했어요.</p>
        {waiting.length > 0 && (
          <p className="break-keep text-[16px] font-medium text-brand">아직 안 쓴 친구: {waiting.map((r) => r.nickname).join(", ")}</p>
        )}
      </section>
    </Screen>
  );
}
