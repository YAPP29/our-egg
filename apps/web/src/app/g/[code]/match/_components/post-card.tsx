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

interface Props {
  post: Post;
  comments: Comment[];
  liked: string[];
  reported: string[];
  nickname: string;
}

export function PostCard({ post, comments, liked, reported, nickname }: Props) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [draft, setDraft] = useState("");

  if (isHidden(reported, post.id)) {
    return (
      <li className="rounded-xl bg-neutral-100 px-4 py-4 text-center text-[13px] font-bold text-neutral-500">신고한 글이에요</li>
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
    <li className="flex flex-col gap-3 rounded-xl border-2 border-neutral-200 p-4">
      <div className="flex items-center gap-2">
        <span className="text-[15px] font-bold">{post.nickname}</span>
        {post.mine && <span className="rounded-full bg-neutral-900 px-1.5 py-0.5 text-[11px] font-bold text-white">나</span>}
        <span className="ml-auto rounded-full border-2 border-neutral-200 px-2.5 py-0.5 text-[12px] font-bold text-neutral-500">
          {topicLabel(post.topic)}
        </span>
      </div>

      <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{post.body}</p>

      <div className="flex items-center gap-2">
        <button
          onClick={() => updateMatch((s) => ({ ...s, liked: toggleLike(s.liked, post.id) }))}
          aria-pressed={isLiked}
          className={`rounded-full border-2 px-3 py-1.5 text-[13px] font-bold transition-colors ${
            isLiked ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200 bg-white text-neutral-900"
          }`}
        >
          나도 그랬어요 {likeCount(post, liked)}
        </button>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="rounded-full px-3 py-1.5 text-[13px] font-bold text-neutral-500"
        >
          댓글 {list.length}
        </button>
        {!post.mine && (
          <button onClick={() => setConfirming(true)} className="ml-auto px-1 py-1.5 text-[12px] text-neutral-500 underline">
            신고
          </button>
        )}
      </div>

      {confirming && (
        <div className="flex flex-col gap-2 rounded-xl border-2 border-red-600 bg-white p-3" role="alertdialog" aria-label="신고 확인">
          <p className="text-[14px] font-bold text-red-600">이 글을 신고할까요?</p>
          <p className="text-[12px] text-neutral-500">신고한 글은 내 화면에서 바로 가려져요.</p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirming(false)}
              className="h-10 flex-1 rounded-xl border-2 border-neutral-200 bg-white text-[14px] font-bold"
            >
              취소
            </button>
            <button
              onClick={() => updateMatch((s) => ({ ...s, reported: reportPost(s.reported, post.id) }))}
              className="h-10 flex-1 rounded-xl bg-red-600 text-[14px] font-bold text-white"
            >
              신고하기
            </button>
          </div>
        </div>
      )}

      {open && (
        <div className="flex flex-col gap-3 border-t-2 border-neutral-100 pt-3">
          {list.length === 0 ? (
            <p className="text-[13px] text-neutral-500">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {list.map((c) => (
                <li key={c.id} className="text-[14px] leading-relaxed">
                  <span className="mr-1.5 font-bold">{c.nickname}</span>
                  <span className="break-words">{c.body}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                // 한글 조합 중 Enter는 글자 확정이라 등록하지 않는다.
                if (e.key === "Enter" && !e.nativeEvent.isComposing) addComment();
              }}
              maxLength={COMMENT_MAX}
              placeholder="댓글 달기"
              aria-label="댓글 달기"
              className="h-10 min-w-0 flex-1 rounded-xl border-2 border-neutral-300 bg-white px-3 text-[14px] outline-none focus:border-neutral-900"
            />
            <button
              onClick={addComment}
              disabled={!canComment}
              className="h-10 shrink-0 rounded-xl bg-neutral-900 px-4 text-[14px] font-bold text-white disabled:opacity-40"
            >
              등록
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
