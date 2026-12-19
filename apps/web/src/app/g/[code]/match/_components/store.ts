"use client";

// DB가 붙기 전까지 내가 쓴 글·댓글·공감·신고는 이 브라우저의 localStorage에만 둔다.
// lint가 effect 안 setState를 막아서 useSyncExternalStore로 읽는다.
import { useSyncExternalStore } from "react";
import type { Comment, Post } from "@/lib/hatch";

export interface MatchState {
  posts: Post[];
  comments: Comment[];
  liked: string[];
  reported: string[];
}

export type MatchSnapshot = { status: "ready"; state: MatchState } | { status: "error" };

const KEY = "kokkok-match-v1";
const EMPTY: MatchState = { posts: [], comments: [], liked: [], reported: [] };
const ERROR: MatchSnapshot = { status: "error" };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: MatchSnapshot = { status: "ready", state: EMPTY };

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function isPost(v: unknown): v is Post {
  return isRecord(v) && typeof v.id === "string" && typeof v.body === "string" && typeof v.typeId === "string";
}

function isComment(v: unknown): v is Comment {
  return isRecord(v) && typeof v.id === "string" && typeof v.postId === "string" && typeof v.body === "string";
}

function parse(raw: string | null): MatchSnapshot {
  if (raw === null) return { status: "ready", state: EMPTY };
  try {
    const v: unknown = JSON.parse(raw);
    if (
      isRecord(v) &&
      Array.isArray(v.posts) && v.posts.every(isPost) &&
      Array.isArray(v.comments) && v.comments.every(isComment) &&
      isStringArray(v.liked) && isStringArray(v.reported)
    ) {
      return { status: "ready", state: { posts: v.posts, comments: v.comments, liked: v.liked, reported: v.reported } };
    }
    return { status: "error" };
  } catch {
    return { status: "error" };
  }
}

function getSnapshot(): MatchSnapshot {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // 사생활 보호 모드 등에서 저장소 자체가 막힌 경우
    return ERROR;
  }
  // 같은 문자열이면 같은 객체를 돌려줘야 useSyncExternalStore가 무한히 다시 그리지 않는다.
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}


function getServerSnapshot(): null {
  return null;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function write(state: MatchState) {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

/** null이면 아직 브라우저 저장소를 읽기 전(서버 렌더)이다. */
export function useMatchStore(): MatchSnapshot | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function updateMatch(fn: (s: MatchState) => MatchState) {
  const snap = getSnapshot();
  write(fn(snap.status === "ready" ? snap.state : EMPTY));
}

export function resetMatch() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 저장소가 막혀 있으면 지울 것도 없다.
  }
  listeners.forEach((l) => l());
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
