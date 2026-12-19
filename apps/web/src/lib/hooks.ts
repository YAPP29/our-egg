"use client";

import { useCallback, useEffect, useState } from "react";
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
// 모임원이 아니면 초대 화면으로 보낸다. 한 번도 못 읽었을 때만 failed가 된다.
export function useGroup(code: string, user: User | null) {
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [missing, setMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = async () => {
      const { data: g, error } = await supabase.from("groups").select("*").eq("code", code).maybeSingle();
      if (!alive) return;
      setFailed(!!error);
      if (error) return;
      if (!g) return setMissing(true);
      const { data: m, error: membersError } = await supabase
        .from("members").select("*").eq("group_id", g.id).order("joined_at");
      if (!alive) return;
      if (membersError) return setFailed(true);
      if (!m.some((row) => row.user_id === user.id)) return router.replace(`/join/${code}`);
      setGroup(g as Group);
      setMembers(m as Member[]);
    };
    load();
    const t = setInterval(load, 5000);
    return () => { alive = false; clearInterval(t); };
  }, [code, user, router, attempt]);
  return { group, members, missing, failed: failed && !group, reload };
}
