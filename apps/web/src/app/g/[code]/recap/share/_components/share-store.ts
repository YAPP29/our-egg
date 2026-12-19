"use client";

// 내 리캡 공유 상태. DB가 붙기 전까지 localStorage에 둔다.
import { useSyncExternalStore } from "react";
import type { RecapShare, ShareScope } from "@/lib/hatch";

const KEY = "kokkok:recap-share";
const EVENT = "kokkok:recap-share";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null, memberId: string): RecapShare | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v === "object" && v !== null && "scope" in v && (v.scope === "all" || v.scope === "type")) {
      return { memberId, scope: v.scope };
    }
  } catch {
    // 깨진 값은 공유 안 한 것으로 본다.
  }
  return null;
}

/** undefined면 아직 불러오는 중(서버 렌더), null이면 공유 안 함. */
export function useMyShare(memberId: string): RecapShare | null | undefined {
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, readRaw, () => undefined);
  return raw === undefined ? undefined : parse(raw, memberId);
}

/** 저장에 실패하면(사생활 보호 모드 등) false. */
export function saveMyShare(scope: ShareScope): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ scope }));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}
