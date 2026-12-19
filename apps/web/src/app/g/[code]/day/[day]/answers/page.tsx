"use client";

// 06 친구 답 · 가려짐 / 07 친구 답 · 열림
// 가릴지는 서버(friend_answers)가 정한다. 가려진 동안에는 글과 사진이 내려오지 않는다.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import type { FriendRow } from "@/lib/types";
import { STEP_LABELS } from "@/data/questions";
import { LoadStatus } from "@/components/status";
import { Header, PrimaryButton, Screen } from "@/components/ui";

export default function AnswersPage() {
  const params = useParams<{ code: string; day: string }>();
  const code = params.code;
  const day = Number(params.day);
  const user = useUser();
  const { group, missing, failed, reload } = useGroup(code, user);
  const [rows, setRows] = useState<FriendRow[] | null>(null);
  const [rowsFailed, setRowsFailed] = useState(false);

  const load = useCallback(async () => {
    if (!group) return;
    const { data, error } = await supabase.rpc("friend_answers", { p_group: group.id, p_day: day });
    setRowsFailed(!!error);
    if (data) setRows(data as FriendRow[]);
  }, [group?.id, day]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  async function pat(answerId: string) {
    await supabase.rpc("toggle_pat", { p_answer: answerId });
    load();
  }

  if (missing) return <Screen><p className="mt-20 text-center text-sub">없는 모임이에요.</p></Screen>;
  if (!rows) return <LoadStatus failed={failed || rowsFailed} reload={() => { reload(); load(); }} />;

  const unlocked = rows[0]?.unlocked ?? false;
  const doneCount = rows.filter((r) => r.done).length;

  return (
    <Screen>
      <Header title="친구들의 답" back={`/g/${code}`} right={`DAY ${day}`} />
      {unlocked ? (
        <div className="mb-2 mt-4 flex flex-col gap-1">
          <h1 className="text-[28px] font-bold leading-snug">{rows.length}명 중 {doneCount}명이 답했어요</h1>
          <p className="text-[16px] text-sub">친구의 이야기에 따뜻한 토닥을 보내요.</p>
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-2">
            <h1 className="break-keep text-[28px] font-bold leading-tight">내 답을 쓰면 친구들의 이야기도 열려요</h1>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/design/day-egg.webp" alt="" className="h-[82px] w-[82px] shrink-0 object-contain" />
          </div>
          <p className="text-[16px] font-bold">{rows.length}명 중 {doneCount}명이 답했어요</p>
        </>
      )}
      <ul className="flex flex-col gap-4">
        {/* 잠긴 동안 내 자리는 아래 '내 답 쓰기' 버튼이 대신한다 */}
        {rows.filter((r) => r.done || !r.is_me).map((r) =>
          !r.done ? (
            <li key={r.member_id} className="flex min-h-16 items-center justify-between gap-2 rounded-2xl bg-brand-soft px-4 py-3">
              <span className="min-w-0 break-keep text-[16px]">{r.nickname} · 아직 답이 없어요</span>
              {/* 콕 찌르기는 ② 담당. 자리만 둔다. */}
              <button disabled className="shrink-0 text-[14px] font-bold text-brand opacity-40">콕 찌르기</button>
            </li>
          ) : (
            <li key={r.member_id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-soft">
              <p className="text-[16px] font-bold">{r.is_me ? `${r.nickname} (나)` : r.nickname}</p>
              {r.answers ? (
                <>
                  {r.answers.map((a) => (
                    <div key={a.id}>
                      <p className="text-[12px] font-bold text-navy">{STEP_LABELS[a.step - 1]}</p>
                      <p className="whitespace-pre-wrap text-[16px] leading-relaxed [overflow-wrap:anywhere]">{a.body}</p>
                      {a.photo_path && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={a.photo_path} alt={`${r.nickname}님이 올린 사진`} className="mt-2 aspect-4/3 w-full rounded-2xl object-cover" />
                      )}
                    </div>
                  ))}
                  {!r.is_me && r.answers[0] && (
                    <button
                      onClick={() => pat(r.answers![0].id)}
                      aria-pressed={r.answers[0].patted}
                      className="-m-2 self-start p-2 text-[16px] font-bold text-sub"
                    >
                      <span className="text-brand">{r.answers[0].patted ? "♥" : "♡"}</span> 토닥 {r.answers[0].pats}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <p role="img" aria-label="가려진 답" className="overflow-hidden whitespace-nowrap text-[16px] text-trail-soft">
                    {"● ".repeat(12)}
                  </p>
                  {r.has_photo && <p className="text-[16px] text-sub">사진이 숨겨져 있어요</p>}
                </>
              )}
            </li>
          ),
        )}
      </ul>
      <div className="flex-1" />
      {unlocked ? (
        // 마무리 투표 화면(08)은 ② 담당. 경로만 이어 둔다.
        <Link href={`/g/${code}/day/${day}/vote`}><PrimaryButton>오늘의 마무리 투표</PrimaryButton></Link>
      ) : (
        <Link href={`/g/${code}/day/${day}`}><PrimaryButton>내 답 쓰기</PrimaryButton></Link>
      )}
    </Screen>
  );
}
