"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Group, Member } from "./types";

// 로그인한 사용자. 없으면 로그인 화면으로 보낸다.
export function useUser(): User | null {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setUser(data.session.user);
      else router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    });
  }, [router, pathname]);
  return user;
}

// 초대 코드로 모임과 모임원을 읽는다. 5초마다 다시 읽는다.
export function useGroup(code: string, user: User | null) {
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = async () => {
      const { data: g } = await supabase.from("groups").select("*").eq("code", code).maybeSingle();
      if (!alive) return;
      if (!g) return setMissing(true);
      setGroup(g as Group);
      const { data: m } = await supabase
        .from("members").select("*").eq("group_id", g.id).order("joined_at");
      if (alive) setMembers((m ?? []) as Member[]);
    };
    load();
    const t = setInterval(load, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [code, user]);
  return { group, members, missing };
}
