// 실행: node --test apps/web/src/lib/daily-rules.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { previewAnswer, remainingPokes, tallyVotes, voteLock } from "./daily-rules.ts";

test("콕은 하루 3번까지", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(remainingPokes), [3, 2, 1, 0, 0]);
});

test("답 미리보기는 30자에서 자르고 이모지를 쪼개지 않는다", () => {
  assert.equal(previewAnswer("가".repeat(30)), "가".repeat(30));
  assert.equal(previewAnswer("🥚".repeat(31)), `${"🥚".repeat(30)}…`);
  assert.equal(previewAnswer(" 줄\n바꿈 "), "줄 바꿈");
});

test("투표 잠금", () => {
  assert.equal(voteLock(true, 5, true), "closed");
  assert.equal(voteLock(false, 2, true), "few-members");
  assert.equal(voteLock(false, 3, false), "no-answer");
  assert.equal(voteLock(false, 3, true), null);
});

test("집계는 표가 많은 순, 동점은 모임 순서", () => {
  const result = tallyVotes(["c", "b", "c", "b"], ["a", "b", "c"]);
  assert.deepEqual(result.map((r) => r.memberId), ["b", "c", "a"]);
  assert.deepEqual(result.map((r) => r.percent), [50, 50, 0]);
  assert.equal(tallyVotes([], ["a"])[0].percent, 0);
});
