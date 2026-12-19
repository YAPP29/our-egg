import { describe, expect, it } from "./test-kit";
import {
  commentsOf,
  DEMO_COMMENTS,
  DEMO_POSTS,
  filterPosts,
  isHidden,
  likeCount,
  POST_MAX,
  reportPost,
  toggleLike,
  validateComment,
  validatePost,
} from "./community";
import { DEMO_ANSWERS, DEMO_ME } from "./demo";
import { judgeMemberType } from "./types";

describe("같은 유형 찾기", () => {
  it("시연의 나는 성장 드라이버형이다", () => {
    expect(judgeMemberType(DEMO_ME, DEMO_ANSWERS)).toBe("growth");
  });

  it("시연 글은 6~8개이고 다른 유형 글이 섞여 있다", () => {
    expect(DEMO_POSTS.length).toBeGreaterThanOrEqual(6);
    expect(DEMO_POSTS.length).toBeLessThanOrEqual(8);
    expect(DEMO_POSTS.some((p) => p.typeId !== "growth")).toBe(true);
  });

  it("같은 유형 글만 남긴다", () => {
    const list = filterPosts(DEMO_POSTS, "growth", "all");
    expect(list.length).toBe(5);
    expect(list.every((p) => p.typeId === "growth")).toBe(true);
  });

  it("주제로 거른다", () => {
    const career = filterPosts(DEMO_POSTS, "growth", "career");
    expect(career.map((p) => p.id).sort()).toEqual(["p-1", "p-4", "p-5"]);
    // 다른 유형의 커리어 글(p-8)은 끼지 않는다.
    expect(career.some((p) => p.id === "p-8")).toBe(false);
  });

  it("결과가 없으면 빈 배열", () => {
    expect(filterPosts(DEMO_POSTS, "free", "all")).toEqual([]);
  });

  it("최신 글이 위로 온다", () => {
    const list = filterPosts(DEMO_POSTS, "growth", "all");
    const times = list.map((p) => Date.parse(p.createdAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it("새 글(UTC 형식)도 시연 글(+09:00)과 시각대로 섞인다", () => {
    const fresh = { ...DEMO_POSTS[0], id: "new", createdAt: "2026-12-18T13:00:00.000Z" }; // = 22:00 KST
    const list = filterPosts([...DEMO_POSTS, fresh], "growth", "all");
    expect(list[0].id).toBe("new");
  });
});

describe("글 검증", () => {
  it("빈 글과 공백만 있는 글은 못 올린다", () => {
    expect(validatePost("")).toEqual({ ok: false, reason: "empty" });
    expect(validatePost("   \n ")).toEqual({ ok: false, reason: "empty" });
  });

  it("앞뒤 공백을 빼고 올린다", () => {
    expect(validatePost("  안녕  ")).toEqual({ ok: true, body: "안녕" });
  });

  it("200자까지 되고 201자는 안 된다", () => {
    expect(validatePost("가".repeat(POST_MAX)).ok).toBe(true);
    expect(validatePost("가".repeat(POST_MAX + 1))).toEqual({ ok: false, reason: "too-long" });
  });

  it("이모지는 한 글자로 센다", () => {
    expect(validatePost("🎄".repeat(POST_MAX)).ok).toBe(true);
  });

  it("댓글도 빈 글은 안 된다", () => {
    expect(validateComment(" ").ok).toBe(false);
    expect(validateComment("저도요").ok).toBe(true);
  });
});

describe("공감과 신고", () => {
  const post = DEMO_POSTS[0];

  it("공감을 누르면 1 늘고, 다시 누르면 돌아온다", () => {
    const once = toggleLike([], post.id);
    expect(likeCount(post, once)).toBe(post.likes + 1);
    const twice = toggleLike(once, post.id);
    expect(twice).toEqual([]);
    expect(likeCount(post, twice)).toBe(post.likes);
  });

  it("신고한 글은 가려지고, 두 번 신고해도 한 번만 남는다", () => {
    expect(isHidden([], post.id)).toBe(false);
    const r = reportPost(reportPost([], post.id), post.id);
    expect(r).toEqual([post.id]);
    expect(isHidden(r, post.id)).toBe(true);
  });

  it("댓글은 그 글 것만, 오래된 순으로", () => {
    const list = commentsOf(DEMO_COMMENTS, "p-1");
    expect(list.map((c) => c.id)).toEqual(["c-1", "c-2"]);
  });
});
