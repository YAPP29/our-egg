"use client";

import { useSyncExternalStore } from "react";

// 알이 깨졌는지 기억한다. ① 담당의 DB가 붙기 전까지 브라우저에만 저장한다.
const KEY = "our-egg:hatched";
const listeners = new Set<() => void>();

function read(): boolean {
  return window.localStorage.getItem(KEY) === "1";
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function writeHatched(v: boolean): void {
  if (v) window.localStorage.setItem(KEY, "1");
  else window.localStorage.removeItem(KEY);
  listeners.forEach((cb) => cb());
}

/** 서버 렌더와 첫 화면에서는 null(불러오는 중), 브라우저에서는 true/false. */
export function useHatched(): boolean | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
