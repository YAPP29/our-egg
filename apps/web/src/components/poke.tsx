"use client";

import { useState, useSyncExternalStore } from "react";
import { getMyPokes, poke, subscribePush } from "@/lib/daily-api";
import { useLoad } from "@/lib/use-load";

/** 아직 안 쓴 친구 옆에 두는 콕 버튼. 하루 3번 제한은 서버가 지킨다. */
export function PokeButton({ toId, name, left }: { toId: string; name: string; left: number }) {
  const [state, setState] = useState({ left, message: "" });
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    try {
      const result = await poke(toId);
      setState({ left: result.left, message: result.error ?? `콕! ${result.left}번 남았어요` });
    } catch {
      setState((s) => ({ ...s, message: "다시 눌러 주세요" }));
    }
    setBusy(false);
  }

  return (
    <span className="flex shrink-0 items-center gap-2">
      <span role="status" className="text-[12px] text-neutral-500">{state.message}</span>
      <button
        type="button"
        onClick={onClick}
        disabled={busy || state.left === 0}
        aria-label={`${name}님 콕 찌르기`}
        className="rounded-lg bg-neutral-900 px-3 py-1.5 text-[13px] font-bold text-white disabled:opacity-40"
      >
        콕 찌르기
      </button>
    </span>
  );
}

const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const noop = () => () => {};
const canAskPush = () =>
  !!vapidKey && "serviceWorker" in navigator && "PushManager" in window && Notification.permission === "default";

/** 홈 배지: 나를 찌른 친구. 오늘 회고를 쓰면 사라진다. 푸시를 못 받아도 여기서 보인다. */
export function PokeBadge() {
  const { data } = useLoad(getMyPokes);
  if (!data?.count) return null;
  return (
    <p role="status" className="flex items-center gap-2.5 rounded-xl bg-neutral-900 p-3 text-[14px] font-bold text-white">
      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-[13px] text-neutral-900">{data.count}</span>
      {data.names.join(", ")}님이 콕 찔렀어요, 오늘 질문이 남았어요
    </p>
  );
}

/** 콕 알림 켜기. 푸시를 못 쓰는 브라우저에서는 아무것도 보이지 않는다. */
export function PushToggle() {
  const available = useSyncExternalStore(noop, canAskPush, () => false);
  const [message, setMessage] = useState("");

  async function enable() {
    try {
      if ((await Notification.requestPermission()) !== "granted")
        return setMessage("알림이 꺼져 있어요. 콕은 배지로 보여 드릴게요.");
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidKey,
      });
      const saved = await subscribePush(subscription.toJSON());
      setMessage(saved ? "이제 콕 알림을 받아요." : "알림을 켜지 못했어요. 콕은 배지로 보여 드릴게요.");
    } catch {
      setMessage("알림을 켜지 못했어요. 콕은 배지로 보여 드릴게요.");
    }
  }

  if (message) return <p role="status" className="text-[13px] text-neutral-600">{message}</p>;
  if (!available) return null;
  return (
    <button onClick={enable} className="self-start rounded-full border-2 border-neutral-900 px-3.5 py-1 text-[13px] font-bold">
      콕 알림 받기
    </button>
  );
}
