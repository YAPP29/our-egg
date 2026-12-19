"use client";

// 처음 온 사람은 온보딩으로, 본 사람은 로그인이나 내 모임으로 보낸다.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useOnboarded } from "@/lib/onboarding";
import { Screen } from "@/components/ui";

export default function Home() {
  const router = useRouter();
  const onboarded = useOnboarded();
  useEffect(() => {
    // null은 아직 저장소를 못 읽은 상태다. 그때 보내면 화면이 깜빡인다.
    if (onboarded === null) return;
    (async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user) return router.replace(onboarded ? "/login" : "/onboarding");
      const { data: rows } = await supabase
        .from("members").select("groups(code, started_at)").eq("user_id", user.id)
        .order("joined_at", { ascending: false }).limit(1);
      const g = (rows?.[0] as { groups?: { code: string; started_at: string | null } } | undefined)?.groups;
      if (!g) router.replace("/new");
      else router.replace(g.started_at ? `/g/${g.code}` : `/g/${g.code}/lobby`);
    })();
  }, [onboarded, router]);
  return <Screen><p className="mt-20 text-center text-neutral-500">불러오는 중이에요</p></Screen>;
}
