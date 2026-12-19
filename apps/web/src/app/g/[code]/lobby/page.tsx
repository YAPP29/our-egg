"use client";

// 03 친구 초대 · 회고 시작: 인원 제한 없음. 방장만 시작할 수 있고, 시작하면 알이 랜덤 배정된다.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import { LoadStatus } from "@/components/status";
import { ErrorText, Header, PrimaryButton, Screen } from "@/components/ui";

const FRIENDS = ["fox", "penguin", "bunny", "polar"];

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

  if (missing) return <Screen><p className="mt-20 text-center text-sub">없는 모임이에요.</p></Screen>;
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
      <Header title="친구 초대" />
      <div className="mt-6 flex flex-col gap-2.5">
        <h1 className="text-[28px] font-bold leading-9">친구를 불러요</h1>
        <p className="text-[16px] text-sub">회고를 시작한 뒤에도 초대할 수 있어요.</p>
      </div>
      <div className="mt-2 flex h-16 items-center gap-3 rounded-2xl bg-white pl-4 pr-2 text-[16px] font-bold">
        <span className="flex-1 truncate">{link.replace(/^https?:\/\//, "")}</span>
        <button onClick={copy} className="h-12 shrink-0 px-3.5 text-brand">
          {copied ? "복사했어요" : "링크 복사"}
        </button>
      </div>
      <h2 className="mt-3 text-[20px] font-bold">들어온 친구 {members.length}명</h2>
      <ul className="flex flex-col gap-2">
        {members.map((m, i) => (
          <li key={m.user_id} className="grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-white pl-2.5 pr-5 font-bold">
            <img src={`/design/lobby-${FRIENDS[i % FRIENDS.length]}.webp`} alt="" className="h-11 w-11" />
            <span className="truncate text-[16px]">{m.user_id === user.id ? `${m.nickname} (나)` : m.nickname}</span>
            <span className="text-right text-[12px] text-brand">{m.user_id === group.host_id ? "방장" : "참여 완료"}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex h-[100px] items-center rounded-2xl bg-brand-soft px-2.5">
        {["star", "snow", "santa"].map((egg) => (
          <img key={egg} src={`/design/lobby-${egg}.webp`} alt="" className="-mr-2 h-[50px] w-[50px] shrink-0" />
        ))}
        <p className="flex-1 break-keep pl-3 text-center text-[16px] font-semibold leading-[19px]">
          시작하면 알 3개 중 하나가 우리 모임의 알이 돼요!
        </p>
      </div>
      <div className="flex-1" />
      <ErrorText>{error}</ErrorText>
      {isHost ? (
        <PrimaryButton onClick={start} disabled={busy}>{busy ? "시작하는 중이에요" : "다 모였어요 · 회고 시작"}</PrimaryButton>
      ) : (
        <p className="rounded-xl bg-brand-soft py-4 text-center text-[16px] font-medium text-sub">방장이 회고를 시작하면 바로 넘어가요</p>
      )}
    </Screen>
  );
}
