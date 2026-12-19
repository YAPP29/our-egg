"use client";

import { useCallback, useEffect, useState } from "react";

/** 5초마다 다시 읽는다. 한 번도 못 읽었을 때만 failed가 된다. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(
    () => load().then((d) => { setData(d); setFailed(false); }, () => setFailed(true)),
    [load],
  );

  useEffect(() => {
    reload();
    const t = setInterval(reload, 5000);
    return () => clearInterval(t);
  }, [reload]);

  return { data, failed: failed && data === undefined, reload };
}
