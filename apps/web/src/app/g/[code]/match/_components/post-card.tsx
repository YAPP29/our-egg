"use client";

import { useState } from "react";
import {
  COMMENT_MAX,
  commentsOf,
  isHidden,
  likeCount,
  reportPost,
  toggleLike,
  topicLabel,
  validateComment,
  type Comment,
  type Post,
} from "@/lib/hatch";
import { newId, updateMatch } from "./store";

// 댓글마다 돌아가며 붙이는 동물 얼굴
const AVATARS = ["bunny", "penguin", "polar", "fox"];

interface Props {
  post: Post;
  /** 첫 글은 댓글까지 펼쳐 보여 준다 */
  defaultOpen: boolean;
  comments: Comment[];
  liked: string[];
  reported: string[];
  nickname: string;
}

export function PostCard({ post, defaultOpen, comments, liked, reported, nickname }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const [confirming, setConfirming] = useState(false);
  const [draft, setDraft] = useState("");

  if (isHidden(reported, post.id)) {
    return (
      <li className="rounded-2xl bg-brand-soft p-5 text-center text-[16px] font-bold text-sub">신고한 글이에요</li>
    );
  }

  const list = commentsOf(comments, post.id);
  const isLiked = liked.includes(post.id);
  const canComment = validateComment(draft).ok;

  function addComment() {
    const v = validateComment(draft);
    if (!v.ok) return;
    updateMatch((s) => ({
      ...s,
      comments: [
        ...s.comments,
        {
          id: newId("c"),
          postId: post.id,
          nickname,
          body: v.body,
          createdAt: new Date().toISOString(),
          mine: true,
        },
      ],
    }));
    setDraft("");
  }

  return (
    <li className="flex flex-col gap-4">
      <div className={`flex flex-col gap-3 rounded-2xl px-4 pb-2 pt-5 ${open ? "bg-white shadow-soft" : "bg-brand-soft"}`}>
        <p className={`break-words text-[16px] font-bold ${open ? "text-brand" : ""}`}>
          {post.nickname}
          {post.mine && " (나)"} · {topicLabel(post.topic)}
        </p>
        <p className={`whitespace-pre-wrap break-words text-[16px] leading-relaxed ${open ? "" : "text-sub"}`}>{post.body}</p>
        <div className="flex items-center gap-3 text-[12px] text-sub">
          <button
            onClick={() => updateMatch((s) => ({ ...s, liked: toggleLike(s.liked, post.id) }))}
            aria-pressed={isLiked}
            className={`py-3 ${isLiked ? "font-bold text-brand" : ""}`}
          >
            {isLiked ? "♥" : "♡"} 나도 그랬어요 {likeCount(post, liked)}
          </button>
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="py-3">
            댓글 {list.length}
          </button>
          {!post.mine && (
            <button onClick={() => setConfirming(true)} className="py-3">
              신고
            </button>
          )}
        </div>
      </div>

      {confirming && (
        <div className="flex flex-col gap-2 rounded-2xl border border-red-600 bg-white p-4" role="alertdialog" aria-label="신고 확인">
          <p className="text-[16px] font-bold text-red-600">이 글을 신고할까요?</p>
          <p className="text-[12px] text-sub">신고한 글은 내 화면에서 바로 가려져요.</p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirming(false)}
              className="h-11 flex-1 rounded-xl bg-brand-soft text-[16px] font-bold text-brand"
            >
              취소
            </button>
            <button
              onClick={() => updateMatch((s) => ({ ...s, reported: reportPost(s.reported, post.id) }))}
              className="h-11 flex-1 rounded-xl bg-red-600 text-[16px] font-bold text-white"
            >
              신고하기
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="flex flex-col gap-4">
          {list.length === 0 ? (
            <p className="px-1 text-[16px] text-sub">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {list.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3.5 px-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/design/lobby-${AVATARS[i % AVATARS.length]}.webp`} alt="" className="h-9 w-9 shrink-0 object-contain" />
                  <div className="min-w-0">
                    <p className="text-[12px] text-sub">{c.nickname}</p>
                    <p className="break-words text-[16px]">{c.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="flex h-12 items-center gap-3 rounded-xl border border-line bg-white px-4 focus-within:ring-2 focus-within:ring-brand">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                // 한글 조합 중 Enter는 글자 확정이라 등록하지 않는다.
                if (e.key === "Enter" && !e.nativeEvent.isComposing) addComment();
              }}
              maxLength={COMMENT_MAX}
              placeholder="댓글 남기기"
              aria-label="댓글 남기기"
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-sub"
            />
            <button
              onClick={addComment}
              disabled={!canComment}
              className="h-full shrink-0 text-[16px] font-bold text-brand disabled:opacity-40"
            >
              등록
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
