"use client";

// 초대 링크로 들어온 사람: 닉네임만 정하고 모임에 들어간다 (02를 건너뛰고 03으로)
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/hooks";
import type { Group } from "@/lib/types";
import { ErrorText, Field, Header, PrimaryButton, Screen } from "@/components/ui";

export default function JoinPage() {
  const { code } = useParams<{ code: string }>();
  const user = useUser();
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [missing, setMissing] = useState(false);
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const go = (g: Group) => router.replace(g.started_at ? `/g/${g.code}` : `/g/${g.code}/lobby`);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: g } = await supabase.from("groups").select("*").eq("code", code).maybeSingle();
      if (!g) return setMissing(true);
      const { data: me } = await supabase
        .from("members").select("user_id").eq("group_id", g.id).eq("user_id", user.id).maybeSingle();
      if (me) return go(g as Group);
      setGroup(g as Group);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, code]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !group) return;
    if (!nickname.trim()) return setError("닉네임을 써 주세요.");
    setBusy(true);
    const { error } = await supabase
      .from("members").insert({ group_id: group.id, user_id: user.id, nickname: nickname.trim() });
    if (error) { setBusy(false); return setError("모임에 들어가지 못했어요. 다시 눌러 주세요."); }
    go(group);
  }

  if (missing) return <Screen><p className="mt-20 text-center text-sub">없는 초대 링크예요.</p></Screen>;
  if (!group) return <Screen><p className="mt-20 text-center text-sub">불러오는 중이에요</p></Screen>;
  return (
    <Screen>
      <Header title="모임 들어가기" />
      <h1 className="mt-8 break-keep text-center text-[28px] font-bold leading-9 [overflow-wrap:anywhere]">‘{group.name}’에<br />초대받았어요</h1>
      <img src="/design/new-dog.webp" alt="" className="mx-auto h-[234px] w-auto" />
      <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
        <Field label="내 닉네임" placeholder="친구들이 알아볼 이름을 입력해 주세요" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} />
        <ErrorText>{error}</ErrorText>
        <div className="flex-1" />
        <PrimaryButton disabled={busy}>{busy ? "들어가는 중이에요" : "모임 들어가기"}</PrimaryButton>
      </form>
    </Screen>
  );
}
