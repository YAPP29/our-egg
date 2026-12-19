import { useSyncExternalStore } from "react";

const KEY = "kokkok:onboarded";
// 같은 탭에서는 storage 이벤트가 오지 않아서, 표시를 남길 때 직접 알린다.
const CHANGED = "kokkok:onboarded-changed";

export function hasSeenOnboarding(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    // 사파리 비공개 모드처럼 저장소를 못 쓰는 환경에서는 안 본 것으로 친다.
    return false;
  }
}

export function markOnboarded(): void {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // 저장에 실패해도 다음 화면으로는 넘어가야 한다.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

// 서버와 첫 hydration에서는 저장소를 읽을 수 없어 null(아직 모름)을 돌려준다.
// 호출하는 쪽은 null일 때 온보딩으로 보내지 말고 기다려야 깜빡임이 없다.
export function useOnboarded(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribe, hasSeenOnboarding, () => null);
}
