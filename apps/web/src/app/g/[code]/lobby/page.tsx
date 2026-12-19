"use client";

// 03 친구 초대 · 회고 시작: 인원 제한 없음. 방장만 시작할 수 있고, 시작하면 알이 랜덤 배정된다.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import { LoadStatus } from "@/components/status";
import { ErrorText, PrimaryButton, Screen } from "@/components/ui";

export default function LobbyPage() {
  const { code } = useParams<{ code: string }>();
  const user = useUser();
  const router = useRouter();
  const { group, members, missing, failed, reload } = useGroup(code, user);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (group?.started_at) router.replace(`/g/${code}`);
  }, [group, code, router]);

  if (missing) return <Screen><p className="mt-20 text-center text-neutral-600">없는 모임이에요.</p></Screen>;
  if (!group || !user) return <LoadStatus failed={failed} reload={reload} />;

  const link = `${window.location.origin}/join/${code}`;
  const isHost = group.host_id === user.id;

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function start() {
    setBusy(true);
    const { error } = await supabase.rpc("start_retro", { p_group: group!.id });
    if (error) { setBusy(false); return setError("시작하지 못했어요. 다시 눌러 주세요."); }
    router.replace(`/g/${code}`);
  }

  return (
    <Screen>
      <h1 className="mt-2 text-[24px] font-extrabold">친구를 불러요</h1>
      <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 p-2 pl-3">
        <span className="flex-1 truncate text-[14px] text-neutral-600">{link.replace(/^https?:\/\//, "")}</span>
        <button onClick={copy} className="h-10 shrink-0 rounded-lg bg-neutral-900 px-4 text-[14px] font-bold text-white">
          {copied ? "복사했어요" : "링크 복사"}
        </button>
      </div>
      <p className="text-[13px] font-semibold text-neutral-600">들어온 친구 · {members.length}명</p>
      <ul className="flex flex-col gap-2">
        {members.map((m) => (
          <li key={m.user_id} className="flex h-14 items-center gap-3 rounded-xl border-2 border-neutral-200 px-3">
            <span className="h-7 w-7 rounded-full bg-neutral-300" aria-hidden />
            <span className="flex-1 text-[15px]">{m.user_id === user.id ? `${m.nickname} (나)` : m.nickname}</span>
            {m.user_id === group.host_id && (
              <span className="rounded-full border-2 border-neutral-900 px-2.5 py-0.5 text-[12px] font-bold">방장</span>
            )}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3 rounded-xl bg-neutral-100 p-3">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex h-14 w-11 shrink-0 items-center justify-center rounded-[50%] border-2 border-dashed border-neutral-400 font-bold text-neutral-500">?</span>
        ))}
        <p className="text-[13px] leading-snug text-neutral-600">시작하면 알 3개 중 하나가 랜덤으로 우리 모임 알이 돼요</p>
      </div>
      <p className="text-center text-[13px] text-neutral-600">시작한 뒤에도 링크로 더 들어올 수 있어요</p>
      <div className="flex-1" />
      <ErrorText>{error}</ErrorText>
      {isHost ? (
        <PrimaryButton onClick={start} disabled={busy}>{busy ? "시작하는 중이에요" : "다 모였어요 · 회고 시작"}</PrimaryButton>
      ) : (
        <p className="rounded-xl bg-neutral-100 py-3.5 text-center text-[14px] text-neutral-600">방장이 회고를 시작하면 바로 넘어가요</p>
      )}
    </Screen>
  );
}
