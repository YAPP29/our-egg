"use client";

import { useState } from "react";

type State = "idle" | "copied" | "failed";

/** 휴대폰 공유 시트를 열고, 없으면 문구를 복사한다. */
export async function shareText(title: string, text: string): Promise<"shared" | "copied" | "cancelled" | "failed"> {
  const url = window.location.origin;
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (e) {
      // 사용자가 공유 시트를 닫은 건 실패가 아니다.
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
    }
  }
  const full = `${text}\n${url}`;
  try {
    await navigator.clipboard.writeText(full);
    return "copied";
  } catch {
    // 카카오톡·인스타 같은 앱 안 브라우저는 클립보드 API를 막아 둔 경우가 많아 예전 방식으로 한 번 더 시도한다.
    return legacyCopy(full) ? "copied" : "failed";
  }
}

function legacyCopy(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

export function ShareButton({
  title,
  text,
  label = "이 장 공유",
  className = "",
}: {
  title: string;
  text: string;
  label?: string;
  className?: string;
}) {
  const [state, setState] = useState<State>("idle");

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const r = await shareText(title, text);
        if (r === "copied") setState("copied");
        else if (r === "failed") setState("failed");
        else setState("idle");
      }}
    >
      {state === "copied" ? "문구를 복사했어요" : state === "failed" ? "공유하지 못했어요" : label}
    </button>
  );
}
