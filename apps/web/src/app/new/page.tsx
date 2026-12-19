"use client";

// 02 모임 만들기: 닉네임과 모임 이름
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/hooks";
import { ErrorText, Field, PrimaryButton, Screen } from "@/components/ui";

const newCode = () => Math.random().toString(36).slice(2, 8);

export default function NewGroupPage() {
  const user = useUser();
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!nickname.trim() || !name.trim()) return setError("닉네임과 모임 이름을 모두 써 주세요.");
    setBusy(true);
    const code = newCode();
    const { data: g, error: e1 } = await supabase
      .from("groups").insert({ code, name: name.trim(), host_id: user.id }).select().single();
    if (e1 || !g) { setBusy(false); return setError("모임을 만들지 못했어요. 다시 눌러 주세요."); }
    const { error: e2 } = await supabase
      .from("members").insert({ group_id: g.id, user_id: user.id, nickname: nickname.trim() });
    if (e2) { setBusy(false); return setError("모임에 들어가지 못했어요. 다시 눌러 주세요."); }
    router.replace(`/g/${code}/lobby`);
  }

  return (
    <Screen>
      <h1 className="mt-6 text-[26px] font-extrabold leading-tight">우리 모임을<br />만들어요</h1>
      <form onSubmit={submit} className="flex flex-1 flex-col gap-4">
        <Field label="내 닉네임" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} />
        <Field label="모임 이름" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} />
        <ErrorText>{error}</ErrorText>
        <div className="flex-1" />
        <PrimaryButton disabled={busy || !user}>{busy ? "만드는 중이에요" : "모임 만들기"}</PrimaryButton>
      </form>
    </Screen>
  );
}
