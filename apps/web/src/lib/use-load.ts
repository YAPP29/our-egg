"use client";

import { useEffect, useMemo, useState } from "react";
import { createPoller } from "./poll";

/** 5초마다 다시 읽는다. 앞 요청이 아직이면 그 차례는 건너뛴다. 한 번도 못 읽었을 때만 failed가 된다. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  const { now: reload, tick } = useMemo(
    () => createPoller(() => load().then((d) => { setData(d); setFailed(false); }, () => setFailed(true))),
    [load],
  );

  useEffect(() => {
    reload();
    const t = setInterval(tick, 5000);
    return () => clearInterval(t);
  }, [reload, tick]);

  return { data, failed: failed && data === undefined, reload };
}
