// 실행: node --import ./src/lib/hatch/test-loader.mjs --test src/lib/demo.test.ts (apps/web에서)
import assert from "node:assert/strict";
import { test } from "node:test";
import { guideStep } from "./demo";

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
