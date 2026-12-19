"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  DEMO_COMMENTS,
  DEMO_POSTS,
  filterPosts,
  getType,
  judgeMemberType,
  POST_MAX,
  TOPICS,
  validatePost,
  type TopicFilter,
  type TopicId,
  type TypeId,
} from "@/lib/hatch";
import { getHatch } from "@/lib/hatch-api";
import { useLoad } from "@/lib/use-load";
import { LoadStatus, Notice } from "@/components/status";
import { cardClass, Header, Screen } from "@/components/ui";
import { newId, resetMatch, updateMatch, useMatchStore } from "./store";
import { PostCard } from "./post-card";

const FILTERS: { id: TopicFilter; label: string }[] = [{ id: "all", label: "전체" }, ...TOPICS];

export function MatchScreen() {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getHatch);
  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  const header = <Header title="같은 유형 찾기" back={`/g/${code}/hatch`} />;

  if (!data.hatched) {
    return (
      <Screen>
        {header}
        <Notice>12/24 알이 깨지면 같은 유형을 찾을 수 있어요</Notice>
        <Link href={`/g/${code}/egg`} className="py-2 text-center text-[16px] font-bold text-brand">
          알 보러 가기
        </Link>
      </Screen>
    );
  }

  const type = getType(judgeMemberType(data.meId, data.answers));
  const nickname = data.group.members.find((m) => m.id === data.meId)?.nickname ?? "나";
  return (
    <Screen>
      {header}
      <Board typeId={type.id} typeName={type.name} nickname={nickname} />
    </Screen>
  );
}

function Board({ typeId, typeName, nickname }: { typeId: TypeId; typeName: string; nickname: string }) {
  const snap = useMatchStore();
  const [filter, setFilter] = useState<TopicFilter>("all");
  const [draft, setDraft] = useState("");
  const [draftTopic, setDraftTopic] = useState<TopicId>("career");
  const [error, setError] = useState("");

  const state = snap?.status === "ready" ? snap.state : null;
  const posts = state ? filterPosts([...state.posts, ...DEMO_POSTS], typeId, filter) : [];
  const comments = state ? [...DEMO_COMMENTS, ...state.comments] : [];
  const length = [...draft].length;

  function submit() {
    const v = validatePost(draft);
    if (!v.ok) {
      setError(v.reason === "empty" ? "내용을 적어 주세요" : `${POST_MAX}자까지 쓸 수 있어요`);
      return;
    }
    updateMatch((s) => ({
      ...s,
      posts: [
        ...s.posts,
        {
          id: newId("p"),
          typeId,
          nickname,
          topic: draftTopic,
          body: v.body,
          likes: 0,
          createdAt: new Date().toISOString(),
          mine: true,
        },
      ],
    }));
    setDraft("");
    setError("");
    // 방금 쓴 글이 필터에 가려지지 않게 그 주제로 맞춘다.
    if (filter !== "all" && filter !== draftTopic) setFilter(draftTopic);
  }

  return (
    <>
      <section className="mt-2 flex min-h-20 items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold text-award">나와 같은 유형</p>
          <h1 className="mt-2 break-keep text-[28px] font-bold leading-tight">{typeName}</h1>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/design/lobby-fox.webp" alt="" className="h-20 w-20 shrink-0 object-contain" />
      </section>

      <div className="grid grid-cols-4 gap-2.5" role="tablist" aria-label="주제">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`h-10 rounded-full text-[16px] font-bold transition-colors ${
              filter === f.id ? "bg-button text-white" : "bg-white text-ink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <section className="mb-2 flex flex-col gap-3 rounded-xl bg-white px-4 py-3.5 focus-within:ring-2 focus-within:ring-brand">
        <div className="flex items-start gap-3">
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError("");
            }}
            rows={1}
            aria-label="내 경험 남기기"
            placeholder="내 경험 남기기"
            className="field-sizing-content min-h-6 min-w-0 flex-1 resize-none text-[16px] leading-6 outline-none placeholder:text-sub"
          />
          <button
            onClick={submit}
            disabled={!state || !validatePost(draft).ok}
            className="-my-2 shrink-0 py-2 text-[16px] font-bold leading-6 text-brand disabled:opacity-40"
          >
            올리기
          </button>
        </div>
        {/* 주제 고르기와 글자 수는 쓰기 시작하면 나온다 */}
        {draft && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1.5" role="radiogroup" aria-label="글 주제">
                {TOPICS.map((t) => (
                  <button
                    key={t.id}
                    role="radio"
                    aria-checked={draftTopic === t.id}
                    onClick={() => setDraftTopic(t.id)}
                    className={`rounded-full px-3 py-1.5 text-[13px] font-bold transition-colors ${
                      draftTopic === t.id ? "bg-button text-white" : "bg-brand-soft text-brand"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className={`text-[12px] ${length > POST_MAX ? "font-bold text-red-600" : "text-sub"}`}>
                {length}/{POST_MAX}
              </span>
            </div>
            <p className="text-[12px] text-sub">실명 없이 닉네임으로만 보여요.</p>
          </>
        )}
        {(error || length > POST_MAX) && (
          <p className="text-[13px] text-red-600">{error || `${POST_MAX}자까지 쓸 수 있어요`}</p>
        )}
      </section>

      {snap === null ? (
        <ul className="flex flex-col gap-3" aria-label="불러오는 중">
          {[0, 1, 2].map((i) => (
            <li key={i} className={`${cardClass} flex animate-pulse flex-col gap-2`}>
              <span className="h-4 w-24 rounded bg-brand-soft" />
              <span className="h-3 rounded bg-brand-soft" />
              <span className="h-3 w-4/5 rounded bg-brand-soft" />
            </li>
          ))}
          <p className="text-center text-[13px] text-sub">글을 불러오는 중이에요</p>
        </ul>
      ) : snap.status === "error" ? (
        <div className={`${cardClass} flex flex-col items-center gap-3 text-center`}>
          <p className="text-[16px] font-bold">글을 불러오지 못했어요</p>
          <p className="text-[13px] text-sub">이 브라우저에 저장된 기록을 읽을 수 없어요.</p>
          <button
            onClick={resetMatch}
            className="rounded-xl bg-button px-4 py-3 text-[16px] font-bold text-white"
          >
            기록 비우고 다시 불러오기
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className={`${cardClass} py-10 text-center`}>
          <p className="text-[16px] font-bold">아직 이 주제의 글이 없어요</p>
          <p className="mt-1 text-[13px] text-sub">첫 번째로 경험을 남겨 보세요.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-5">
          {posts.map((p, i) => (
            <PostCard
              key={p.id}
              post={p}
              defaultOpen={i === 0}
              comments={comments}
              liked={state?.liked ?? []}
              reported={state?.reported ?? []}
              nickname={nickname}
            />
          ))}
        </ul>
      )}
    </>
  );
}
