// 실행: node --import ./src/lib/hatch/test-loader.mjs --test src/lib/poll.test.ts (apps/web에서)
import assert from "node:assert/strict";
import { test } from "node:test";
import { createPoller } from "./poll";

function slowRun() {
  const finish: (() => void)[] = [];
  const run = () => new Promise<void>((resolve) => finish.push(resolve));
  return { run, finish };
}

test("앞 요청이 끝나지 않았으면 정기 요청을 쌓지 않는다", async () => {
  const { run, finish } = slowRun();
  const poller = createPoller(run);
  poller.now();
  for (let i = 0; i < 14; i++) poller.tick();
  assert.equal(finish.length, 1);

  finish[0]();
  await new Promise((r) => setImmediate(r));
  poller.tick();
  assert.equal(finish.length, 2);
});

test("직접 다시 읽기는 앞 요청이 있어도 바로 보낸다", () => {
  const { run, finish } = slowRun();
  const poller = createPoller(run);
  poller.tick();
  poller.now();
  assert.equal(finish.length, 2);
});
