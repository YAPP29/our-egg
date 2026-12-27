// 실행: node --import ./src/lib/hatch/test-loader.mjs --test src/lib/demo.test.ts (apps/web에서)
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_GUEST_DAYS } from "../data/demo-seed";
import { guideStep } from "./demo";
import { topWords } from "./hatch/recap";

test("다 읽기 전에는 할 일을 정하지 않는다", () => {
  assert.equal(guideStep({ myDone: null, voted: true, hatched: false }), "loading");
  assert.equal(guideStep({ myDone: true }), "loading");
  assert.equal(guideStep({ myDone: false }), "loading");
});

test("답 쓰기 → 투표 → 부화 날로 넘기기 → 알 깨기 순서로 안내한다", () => {
  assert.equal(guideStep({ myDone: false, voted: false, hatched: false }), "write");
  assert.equal(guideStep({ myDone: true, voted: false, hatched: false }), "vote");
  assert.equal(guideStep({ myDone: true, voted: true, hatched: false }), "finish");
  assert.equal(guideStep({ myDone: true, voted: true, hatched: true }), "hatch");
});

test("답 앞에 붙인 '(예시)' 표시는 자주 쓴 말로 세지 않는다", () => {
  const answers = DEMO_GUEST_DAYS.map(([happened, reflect, carryOn], i) => ({
    memberId: "guest", day: i + 1, happened, reflect, carryOn, pats: 0,
  }));
  const words = topWords(answers, 100).map((w) => w.word);
  assert.ok(words.length > 0);
  assert.ok(!words.includes("예시"));
});
