/**
 * 주기적으로 다시 읽기. 앞 요청이 끝나지 않았으면 이번 차례는 건너뛴다.
 * 서버 액션은 한 번에 하나씩만 나가서, 쌓아 두면 버튼을 누른 요청까지 그 뒤에서 기다린다.
 */
export function createPoller(run: () => Promise<void>) {
  let pending = 0;
  const now = async () => {
    pending += 1;
    try {
      await run();
    } finally {
      pending -= 1;
    }
  };
  const tick = () => {
    if (pending === 0) void now();
  };
  return { now, tick };
}
