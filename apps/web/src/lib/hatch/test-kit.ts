// vitest 없이 node:test로 돌리기 위한 최소 expect. 실행: npm run test:hatch
import assert from "node:assert/strict";
export { describe, it } from "node:test";

export function expect<T>(actual: T) {
  const n = actual as unknown as number;
  return {
    toBe: (v: T) => assert.equal(actual, v),
    toEqual: (v: unknown) => assert.deepEqual(actual, v),
    toBeNull: () => assert.equal(actual, null),
    toHaveLength: (len: number) => assert.equal((actual as unknown as { length: number }).length, len),
    toBeGreaterThan: (v: number) => assert.ok(n > v, `${n} > ${v}`),
    toBeGreaterThanOrEqual: (v: number) => assert.ok(n >= v, `${n} >= ${v}`),
    toBeLessThanOrEqual: (v: number) => assert.ok(n <= v, `${n} <= ${v}`),
  };
}
