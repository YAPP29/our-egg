"use client";

// 들어오면 내 모임으로 보낸다. 모임이 없으면 모임 만들기로.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/hooks";
import { Screen } from "@/components/ui";

export default function Home() {
  const user = useUser();
  const router = useRouter();
  useEffect(() => {
    if (!user) return;
    supabase
      .from("members").select("groups(code, started_at)").eq("user_id", user.id)
      .order("joined_at", { ascending: false }).limit(1)
      .then(({ data }) => {
        const g = (data?.[0] as { groups?: { code: string; started_at: string | null } } | undefined)?.groups;
        if (!g) router.replace("/new");
        else router.replace(g.started_at ? `/g/${g.code}` : `/g/${g.code}/lobby`);
      });
  }, [user, router]);
  return <Screen><p className="mt-20 text-center text-neutral-500">불러오는 중이에요</p></Screen>;
}
