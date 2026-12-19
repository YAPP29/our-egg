"use client";

// 06 친구 답 · 가려짐 / 07 친구 답 · 열림
// 가릴지는 서버(friend_answers)가 정한다. 가려진 동안에는 글과 사진이 내려오지 않는다.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import type { FriendRow } from "@/lib/types";
import { STEP_LABELS, TOPICS } from "@/data/questions";
import { LoadStatus } from "@/components/status";
import { PrimaryButton, Screen } from "@/components/ui";

const stripes = "bg-[repeating-linear-gradient(135deg,#e5e5e5_0_8px,#f5f5f5_8px_16px)]";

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

  if (missing) return <Screen><p className="mt-20 text-center text-neutral-600">없는 모임이에요.</p></Screen>;
  if (!rows) return <LoadStatus failed={failed || rowsFailed} reload={() => { reload(); load(); }} />;

  const unlocked = rows[0]?.unlocked ?? false;
  const doneCount = rows.filter((r) => r.done).length;

  return (
    <Screen>
      <p className="text-[13px] font-semibold text-neutral-500">DAY {day} · {TOPICS[day]}</p>
      {!unlocked && (
        <div className="flex items-center gap-3 rounded-xl bg-neutral-900 p-3 pl-4 text-white">
          <p className="flex-1 text-[14px] font-bold">내 답을 쓰면 친구 답이 보여요</p>
          <Link href={`/g/${code}/day/${day}`} className="rounded-lg bg-white px-4 py-2 text-[14px] font-bold text-neutral-900">답하기</Link>
        </div>
      )}
      <p className="text-[13px] font-semibold text-neutral-600">{rows.length}명 중 {doneCount}명 답함</p>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.member_id} className="flex flex-col gap-2.5 rounded-xl border-2 border-neutral-200 p-3.5">
            <div className="flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-full bg-neutral-300" aria-hidden />
              <span className="text-[14px] font-bold">{r.is_me ? `${r.nickname} (나)` : r.nickname}</span>
            </div>
            {!r.done ? (
              <div className="flex items-center gap-2 rounded-lg bg-neutral-100 p-2 pl-3">
                <span className="flex-1 text-[14px] text-neutral-600">아직 안 답했어요</span>
                {/* 콕 찌르기는 ② 담당. 자리만 둔다. */}
                {!r.is_me && <button disabled className="rounded-lg bg-neutral-900 px-3 py-1.5 text-[13px] font-bold text-white opacity-40">콕 찌르기</button>}
              </div>
            ) : r.answers ? (
              <>
                {r.answers.map((a) => (
                  <div key={a.id}>
                    <p className="text-[12px] font-bold text-neutral-500">{STEP_LABELS[a.step - 1]}</p>
                    <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{a.body}</p>
                  </div>
                ))}
                {!r.is_me && r.answers[0] && (
                  <button
                    onClick={() => pat(r.answers![0].id)}
                    className={`self-start rounded-full border-2 border-neutral-900 px-3.5 py-1 text-[13px] font-bold ${r.answers[0].patted ? "bg-neutral-900 text-white" : ""}`}
                  >
                    토닥 {r.answers[0].pats}
                  </button>
                )}
              </>
            ) : (
              <div aria-label="가려진 답" className="flex flex-col gap-1.5">
                <span className="h-3 rounded bg-neutral-200" />
                <span className="h-3 w-4/5 rounded bg-neutral-200" />
                {r.has_photo && <span className={`flex h-16 items-center justify-center rounded-lg text-[12px] text-neutral-500 ${stripes}`}>사진 가려짐</span>}
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      {unlocked && (
        // 마무리 투표 화면(08)은 ② 담당. 경로만 이어 둔다.
        <Link href={`/g/${code}/day/${day}/vote`}><PrimaryButton>오늘의 마무리 투표</PrimaryButton></Link>
      )}
      <Link href={`/g/${code}`} className="text-center text-[13px] text-neutral-600 underline">홈으로</Link>
    </Screen>
  );
}
