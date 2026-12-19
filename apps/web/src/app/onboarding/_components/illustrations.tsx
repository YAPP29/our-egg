import type { MouseEvent, ReactNode } from "react";

// 로고 글자 조각의 자리(위, 오른쪽, 아래, 왼쪽). 피그마의 레이어 값을 그대로 옮겼다.
const LOGO = [
  ["shadow", "5.54% 0.16% 0.83% 2.56%"],
  ["kieuk", "0.33% 51.86% 54.01% 3.78%"],
  ["o", "33.22% 50.21% 37.74% 0.09%"],
  ["giyeok", "56.93% 54.22% 6.59% 3.55%"],
  ["kieuk", "0.33% 4.6% 54.01% 51.04%"],
  ["o", "33.22% 2.95% 37.74% 47.35%"],
  ["giyeok", "56.93% 6.96% 6.59% 50.81%"],
];

export function Logo() {
  return (
    <h1 aria-label="콕콕" className="relative h-[117px] w-[202px]">
      {LOGO.map(([part, inset], i) => (
        <span key={i} className="absolute" style={{ inset }}>
          <img src={`/design/logo-${part}.svg`} alt="" className="block size-full max-w-none" />
        </span>
      ))}
    </h1>
  );
}

function Egg({ className = "" }: { className?: string }) {
  return <img src="/design/egg-snow.webp" alt="" className={`w-auto max-w-none ${className}`} />;
}

function Friend({ name, className = "" }: { name: string; className?: string }) {
  return <img src={`/design/lobby-${name}.webp`} alt="" className={`h-16 w-16 ${className}`} />;
}

// 1장: 친구들이 알을 둘러싼 모습
export function FriendsArt() {
  return (
    <div className="relative h-56 w-56" aria-hidden>
      <Egg className="absolute left-1/2 top-1/2 h-32 -translate-x-1/2 -translate-y-1/2" />
      <Friend name="fox" className="absolute left-0 top-2" />
      <Friend name="penguin" className="absolute right-0 top-2" />
      <Friend name="bunny" className="absolute bottom-0 left-2" />
      <Friend name="polar" className="absolute bottom-0 right-2" />
    </div>
  );
}

function HiddenAnswer({ id }: { id: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
      <div className="h-9 w-9 shrink-0 rounded-full bg-trail-soft" />
      <svg className="h-10 w-full rounded-md" aria-hidden>
        <defs>
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="10" className="fill-trail-soft" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" className="fill-brand-soft" />
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

// 2장: 가려진 답 카드와 "콕!" 말풍선
export function LockedArt() {
  return (
    <div className="relative flex w-60 flex-col gap-3 pt-10" aria-hidden>
      <div className="absolute right-2 top-0 rounded-2xl rounded-br-none bg-brand px-4 py-2 text-[16px] font-extrabold text-white">
        콕!
      </div>
      <HiddenAnswer id="onboarding-stripe-a" />
      <HiddenAnswer id="onboarding-stripe-b" />
    </div>
  );
}

const VOTES = [
  { name: "지우", width: "w-full", first: true },
  { name: "민서", width: "w-3/5", first: false },
  { name: "하람", width: "w-1/3", first: false },
];

// 3장: 이름 카드와 1등 표시
export function VoteArt() {
  return (
    <div className="flex w-60 flex-col gap-2.5" aria-hidden>
      {VOTES.map((v) => (
        <div
          key={v.name}
          className={`flex items-center gap-3 rounded-xl bg-white p-3 ${v.first ? "ring-2 ring-brand" : ""}`}
        >
          <span className="w-9 shrink-0 text-[14px] font-bold text-ink">{v.name}</span>
          <div className="h-2.5 flex-1 rounded-full bg-brand-soft">
            <div className={`h-full rounded-full ${v.width} ${v.first ? "bg-brand" : "bg-trail-soft"}`} />
          </div>
          {v.first ? (
            <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">1등</span>
          ) : (
            <span className="w-8 shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}

// 전역 스타일을 건드리지 않으려고 keyframes 대신 Web Animations API로 흔든다.
function wobble(e: MouseEvent<HTMLButtonElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  e.currentTarget.animate(
    [
      { transform: "rotate(0deg)" },
      { transform: "rotate(-9deg)" },
      { transform: "rotate(7deg)" },
      { transform: "rotate(-4deg)" },
      { transform: "rotate(0deg)" },
    ],
    { duration: 450, easing: "ease-in-out" },
  );
}

// 마지막 장: 두드리면 흔들린다.
export function TapEggArt() {
  return (
    <button type="button" onClick={wobble} aria-label="알 두드리기" className="origin-bottom touch-manipulation">
      <Egg className="h-56" />
    </button>
  );
}

// 초대 장: 알 하나와 초대한 친구
export function InviteArt() {
  return (
    <div className="relative h-44 w-44" aria-hidden>
      <Egg className="absolute left-1/2 top-0 h-40 -translate-x-1/2" />
      <Friend name="fox" className="absolute bottom-0 right-0" />
    </div>
  );
}
