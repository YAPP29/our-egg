import type { MouseEvent, ReactNode } from "react";

const EGG_PATH = "M50 5 C78 5 95 55 95 80 C95 108 75 125 50 125 C25 125 5 108 5 80 C5 55 22 5 50 5 Z";

function Egg({ className = "", children }: { className?: string; children?: ReactNode }) {
  return (
    <svg viewBox="0 0 100 130" className={className} aria-hidden>
      <path d={EGG_PATH} className="fill-neutral-200 stroke-neutral-900" strokeWidth="3" />
      {children}
    </svg>
  );
}

function Face({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`h-14 w-14 ${className}`} aria-hidden>
      <circle cx="20" cy="20" r="18" className="fill-white stroke-neutral-900" strokeWidth="2.5" />
      <circle cx="14" cy="18" r="2" className="fill-neutral-900" />
      <circle cx="26" cy="18" r="2" className="fill-neutral-900" />
      <path d="M14 25 Q20 30 26 25" className="fill-none stroke-neutral-900" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// 1장: 친구들이 알을 둘러싼 모습
export function FriendsArt() {
  return (
    <div className="relative h-56 w-56" aria-hidden>
      <Egg className="absolute left-1/2 top-1/2 h-32 -translate-x-1/2 -translate-y-1/2" />
      <Face className="absolute left-0 top-2" />
      <Face className="absolute right-0 top-2" />
      <Face className="absolute bottom-0 left-2" />
      <Face className="absolute bottom-0 right-2" />
    </div>
  );
}

function HiddenAnswer({ id }: { id: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-neutral-900 bg-white p-3">
      <div className="h-9 w-9 shrink-0 rounded-full bg-neutral-300" />
      <svg className="h-10 w-full rounded-md" aria-hidden>
        <defs>
          <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="10" className="fill-neutral-300" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" className="fill-neutral-100" />
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

// 2장: 가려진 답 카드와 "콕!" 말풍선
export function LockedArt() {
  return (
    <div className="relative flex w-60 flex-col gap-3 pt-10" aria-hidden>
      <div className="absolute right-2 top-0 rounded-2xl rounded-br-none bg-neutral-900 px-4 py-2 text-[16px] font-extrabold text-white">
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
          className={`flex items-center gap-3 rounded-xl border-2 p-3 ${v.first ? "border-neutral-900 bg-white" : "border-neutral-300 bg-white"}`}
        >
          <span className="w-9 shrink-0 text-[14px] font-bold text-neutral-900">{v.name}</span>
          <div className="h-2.5 flex-1 rounded-full bg-neutral-100">
            <div className={`h-full rounded-full ${v.width} ${v.first ? "bg-neutral-900" : "bg-neutral-300"}`} />
          </div>
          {v.first ? (
            <span className="shrink-0 rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-bold text-white">1등</span>
          ) : (
            <span className="w-8 shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}

const CRACKS = [
  "M50 6 L45 22 L54 34 L47 48",
  "M12 62 L26 66 L32 78",
  "M90 66 L76 72 L70 86",
  "M28 112 L38 100 L34 90",
  "M68 118 L60 106 L66 94",
];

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

// 4장: 금이 간 알. 두드리면 흔들린다.
export function CrackedEggArt() {
  return (
    <button type="button" onClick={wobble} aria-label="알 두드리기" className="origin-bottom touch-manipulation">
      <Egg className="h-48">
        {CRACKS.map((d) => (
          <path key={d} d={d} className="fill-none stroke-neutral-900" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </Egg>
    </button>
  );
}

// 초대 장: 알 하나와 초대한 친구
export function InviteArt() {
  return (
    <div className="relative h-44 w-44" aria-hidden>
      <Egg className="absolute left-1/2 top-0 h-40 -translate-x-1/2" />
      <Face className="absolute bottom-0 right-0" />
    </div>
  );
}
