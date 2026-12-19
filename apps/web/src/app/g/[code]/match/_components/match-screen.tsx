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
import { PrimaryButton, Screen } from "@/components/ui";
import { newId, resetMatch, updateMatch, useMatchStore } from "./store";
import { PostCard } from "./post-card";

const FILTERS: { id: TopicFilter; label: string }[] = [{ id: "all", label: "전체" }, ...TOPICS];

export function MatchScreen() {
  const { code } = useParams<{ code: string }>();
  const { data, failed, reload } = useLoad(getHatch);
  if (!data) return <LoadStatus failed={failed} reload={reload} />;

  const back = (
    <Link href={`/g/${code}/hatch`} className="self-start text-[13px] font-semibold text-neutral-500">
      ← 부화 결과로
    </Link>
  );

  if (!data.hatched) {
    return (
      <Screen>
        {back}
        <h1 className="text-[22px] font-extrabold">같은 유형 찾기</h1>
        <Notice>12/24 알이 깨지면 같은 유형을 찾을 수 있어요</Notice>
        <Link href={`/g/${code}/egg`} className="text-center text-[13px] text-neutral-600 underline">
          알 보러 가기
        </Link>
      </Screen>
    );
  }

  const type = getType(judgeMemberType(data.meId, data.answers));
  const nickname = data.group.members.find((m) => m.id === data.meId)?.nickname ?? "나";
  return (
    <Screen>
      {back}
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
      <section className="rounded-xl bg-neutral-900 px-5 py-6 text-white">
        <p className="text-[13px] font-semibold text-neutral-300">나의 유형</p>
        <h1 className="mt-1 text-[22px] font-extrabold">{typeName}</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-neutral-300">
          같은 유형끼리 올해 이야기를 나눠요. 실명 없이 닉네임으로만 보여요.
        </p>
      </section>

      <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="주제">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`shrink-0 rounded-full border-2 px-4 py-2 text-[13px] font-bold transition-colors ${
              filter === f.id
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-200 bg-white text-neutral-500"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <section className="flex flex-col gap-3 rounded-xl border-2 border-neutral-200 p-4">
        <label htmlFor="match-draft" className="text-[14px] font-bold">
          내 경험 남기기
        </label>
        <textarea
          id="match-draft"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError("");
          }}
          rows={3}
          placeholder="올해 비슷한 일을 겪은 사람에게 하고 싶은 말"
          className="resize-none rounded-xl border-2 border-neutral-300 bg-white px-3 py-2.5 text-[15px] leading-relaxed outline-none placeholder:text-neutral-400 focus:border-neutral-900"
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5" role="radiogroup" aria-label="글 주제">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                role="radio"
                aria-checked={draftTopic === t.id}
                onClick={() => setDraftTopic(t.id)}
                className={`rounded-full border-2 px-3 py-1.5 text-[13px] font-bold transition-colors ${
                  draftTopic === t.id
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-200 bg-white text-neutral-500"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className={`text-[12px] ${length > POST_MAX ? "font-bold text-neutral-900" : "text-neutral-500"}`}>
            {length}/{POST_MAX}
          </span>
        </div>
        {(error || length > POST_MAX) && (
          <p className="text-[13px] text-red-600">{error || `${POST_MAX}자까지 쓸 수 있어요`}</p>
        )}
        <PrimaryButton onClick={submit} disabled={!state || !validatePost(draft).ok}>
          올리기
        </PrimaryButton>
      </section>

      {snap === null ? (
        <ul className="flex flex-col gap-3" aria-label="불러오는 중">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex animate-pulse flex-col gap-2 rounded-xl border-2 border-neutral-200 p-4">
              <span className="h-4 w-24 rounded bg-neutral-100" />
              <span className="h-3 rounded bg-neutral-100" />
              <span className="h-3 w-4/5 rounded bg-neutral-100" />
            </li>
          ))}
          <p className="text-center text-[13px] text-neutral-500">글을 불러오는 중이에요</p>
        </ul>
      ) : snap.status === "error" ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-neutral-200 p-6 text-center">
          <p className="text-[15px] font-bold">글을 불러오지 못했어요</p>
          <p className="text-[13px] text-neutral-500">이 브라우저에 저장된 기록을 읽을 수 없어요.</p>
          <button
            onClick={resetMatch}
            className="rounded-full bg-neutral-900 px-4 py-2 text-[13px] font-bold text-white"
          >
            기록 비우고 다시 불러오기
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-neutral-200 px-4 py-10 text-center">
          <p className="text-[15px] font-bold">아직 이 주제의 글이 없어요</p>
          <p className="mt-1 text-[13px] text-neutral-500">첫 번째로 경험을 남겨 보세요.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {posts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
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
