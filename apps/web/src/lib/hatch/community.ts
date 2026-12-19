// 18 같은 유형 찾기: 같은 유형끼리 닉네임으로 경험을 나누는 게시판의 규칙.
// 화면과 (나중에 붙을) 서버가 같은 규칙을 쓰도록 순수 함수로만 둔다.
// index.ts에는 넣지 않았다. 공용 파일을 건드리지 않으려고 web에서 상대 경로로 직접 가져다 쓴다.

import type { TypeId } from "./types";

export type TopicId = "career" | "relation" | "health";
export type TopicFilter = TopicId | "all";

export const TOPICS: { id: TopicId; label: string }[] = [
  { id: "career", label: "커리어" },
  { id: "relation", label: "관계" },
  { id: "health", label: "건강" },
];

export function topicLabel(id: TopicId): string {
  return TOPICS.find((t) => t.id === id)?.label ?? id;
}

export const POST_MAX = 200;
export const COMMENT_MAX = 100;

export interface Post {
  id: string;
  typeId: TypeId;
  /** 실명 대신 쓰는 익명 별명 */
  nickname: string;
  topic: TopicId;
  body: string;
  /** 나를 뺀 다른 사람들의 '나도 그랬어요' 수. 내 공감은 따로 더한다. */
  likes: number;
  createdAt: string;
  mine?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  nickname: string;
  body: string;
  createdAt: string;
  mine?: boolean;
}

// ---- 시연용 가짜 데이터. 실제 사용자의 글이 아니다. ----

export const DEMO_POSTS: Post[] = [
  {
    id: "p-1",
    typeId: "growth",
    nickname: "퇴근하는 곰",
    topic: "career",
    body: "서류 스무 번 떨어지고 스물한 번째에 붙었어요. 떨어질 때마다 자소서를 조금씩 고친 게 결국 쌓였더라고요.",
    likes: 12,
    createdAt: "2026-12-18T21:10:00+09:00",
  },
  {
    id: "p-2",
    typeId: "growth",
    nickname: "새벽 러너",
    topic: "health",
    body: "공부한다고 잠을 줄였다가 몸이 먼저 무너졌어요. 내년엔 성장보다 수면을 먼저 챙기려고요.",
    likes: 8,
    createdAt: "2026-12-18T06:40:00+09:00",
  },
  {
    id: "p-3",
    typeId: "growth",
    nickname: "혼밥 고수",
    topic: "relation",
    body: "이직 준비하느라 친구들 연락을 다 미뤘는데, 합격하고 제일 먼저 축하해 준 것도 그 친구들이었어요.",
    likes: 15,
    createdAt: "2026-12-17T19:05:00+09:00",
  },
  {
    id: "p-4",
    typeId: "growth",
    nickname: "야근하는 펭귄",
    topic: "career",
    body: "첫 프로젝트에서 크게 실수했는데 팀장님이 '이건 배우는 비용'이라고 해 주셔서 버텼어요.",
    likes: 6,
    createdAt: "2026-12-17T23:30:00+09:00",
  },
  {
    id: "p-5",
    typeId: "growth",
    nickname: "자격증 수집가",
    topic: "career",
    body: "올해 자격증 세 개 땄어요. 근데 제일 뿌듯한 건 공부하는 습관이 생긴 거예요.",
    likes: 4,
    createdAt: "2026-12-16T22:15:00+09:00",
  },
  // 아래는 다른 유형의 글이다. 같은 유형만 보여야 해서 화면에서는 걸러져야 한다.
  {
    id: "p-6",
    typeId: "recovery",
    nickname: "다시 걷는 고양이",
    topic: "health",
    body: "사고 나고 재활하면서 처음으로 5km를 다시 뛰었어요.",
    likes: 20,
    createdAt: "2026-12-18T08:00:00+09:00",
  },
  {
    id: "p-7",
    typeId: "homebody",
    nickname: "이불 밖은 위험해",
    topic: "relation",
    body: "올해는 약속을 줄이고 집에서 요리하는 시간을 늘렸어요.",
    likes: 9,
    createdAt: "2026-12-17T12:00:00+09:00",
  },
  {
    id: "p-8",
    typeId: "explorer",
    nickname: "배낭 멘 오리",
    topic: "career",
    body: "퇴사하고 처음 혼자 해외에 다녀왔어요.",
    likes: 11,
    createdAt: "2026-12-16T10:00:00+09:00",
  },
];

export const DEMO_COMMENTS: Comment[] = [
  { id: "c-1", postId: "p-1", nickname: "새벽 러너", body: "스물한 번째라니 진짜 대단해요. 저도 아직 고치는 중이에요.", createdAt: "2026-12-18T21:40:00+09:00" },
  { id: "c-2", postId: "p-1", nickname: "혼밥 고수", body: "자소서 조금씩 고치기, 저도 해 볼게요!", createdAt: "2026-12-18T22:02:00+09:00" },
  { id: "c-3", postId: "p-2", nickname: "퇴근하는 곰", body: "저도 잠 줄였다가 감기만 세 번 걸렸어요ㅠ", createdAt: "2026-12-18T07:20:00+09:00" },
  { id: "c-4", postId: "p-3", nickname: "야근하는 펭귄", body: "이거 읽고 미뤄 둔 친구한테 연락했어요.", createdAt: "2026-12-17T20:11:00+09:00" },
  { id: "c-5", postId: "p-6", nickname: "이불 밖은 위험해", body: "다른 유형 글에 달린 댓글이라 안 보여야 해요.", createdAt: "2026-12-18T09:00:00+09:00" },
];

/** 시연에서 내가 쓰는 익명 별명. 로그인이 붙으면 사용자마다 정해 준다. */
export const MY_DEMO_NICKNAME = "눈 오는 날 곰돌이";

// ---- 규칙 ----
// 시각은 시연 데이터(+09:00)와 새 글(toISOString, Z)의 형식이 달라 문자열 대신 Date.parse로 비교한다.

export type ValidateResult = { ok: true; body: string } | { ok: false; reason: "empty" | "too-long" };

function validateText(raw: string, max: number): ValidateResult {
  const body = raw.trim();
  if (!body) return { ok: false, reason: "empty" };
  // 이모지가 한 글자로 세어지도록 코드 포인트로 센다.
  if ([...body].length > max) return { ok: false, reason: "too-long" };
  return { ok: true, body };
}

/** 글: 공백만 있으면 안 되고, 앞뒤 공백을 뺀 뒤 200자 이하. */
export function validatePost(raw: string): ValidateResult {
  return validateText(raw, POST_MAX);
}

export function validateComment(raw: string): ValidateResult {
  return validateText(raw, COMMENT_MAX);
}

/** 내 유형의 글만, 주제가 맞는 것만, 최신 글이 위로. */
export function filterPosts(posts: Post[], typeId: TypeId, topic: TopicFilter): Post[] {
  return posts
    .filter((p) => p.typeId === typeId && (topic === "all" || p.topic === topic))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

/** 공감 토글: 이미 공감한 글이면 빼고, 아니면 넣는다. */
export function toggleLike(liked: string[], postId: string): string[] {
  return liked.includes(postId) ? liked.filter((id) => id !== postId) : [...liked, postId];
}

export function likeCount(post: Post, liked: string[]): number {
  return post.likes + (liked.includes(post.id) ? 1 : 0);
}

/** 신고는 되돌리지 않는다. 같은 글을 두 번 신고해도 한 번만 남긴다. */
export function reportPost(reported: string[], postId: string): string[] {
  return reported.includes(postId) ? reported : [...reported, postId];
}

export function isHidden(reported: string[], postId: string): boolean {
  return reported.includes(postId);
}

/** 한 글의 댓글을 오래된 순으로. */
export function commentsOf(comments: Comment[], postId: string): Comment[] {
  return comments
    .filter((c) => c.postId === postId)
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}
