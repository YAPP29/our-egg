"use client";

// 02 모임 만들기: 닉네임과 모임 이름
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/hooks";
import { ErrorText, Field, Header, PrimaryButton, Screen } from "@/components/ui";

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
      <Header title="모임 만들기" />
      <h1 className="mt-8 text-center text-[28px] font-bold leading-9">우리만의 모임을<br />만들어 봐요</h1>
      <img src="/design/new-dog.webp" alt="" className="mx-auto h-[234px] w-auto" />
      <form onSubmit={submit} className="flex flex-1 flex-col gap-8">
        <Field label="내 닉네임" placeholder="친구들이 알아볼 이름을 입력해 주세요" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} />
        <Field label="모임 이름" placeholder="예시 눈꽃 모임" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} />
        <ErrorText>{error}</ErrorText>
        <p className="mt-auto text-center text-[12px] text-sub">초대 링크가 있다면 바로 참여할 수 있어요.</p>
        <PrimaryButton disabled={busy || !user}>{busy ? "만드는 중이에요" : "모임 만들기"}</PrimaryButton>
      </form>
    </Screen>
  );
}
