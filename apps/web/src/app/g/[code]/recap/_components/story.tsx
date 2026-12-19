"use client";

// 인스타 스토리처럼 넘겨 보는 리캡 틀. 14·15 개인 리캡과 16 그룹 리캡이 같이 쓴다.
import { useState, type ReactNode } from "react";
import Link from "next/link";

const TONES = {
  dark: "bg-neutral-900 text-white",
  mid: "bg-neutral-700 text-white",
} as const;

export type StoryTone = keyof typeof TONES;

export function Story({
  cards,
  tone,
  label,
  closeHref,
}: {
  cards: ReactNode[];
  tone: StoryTone;
  label: string;
  closeHref: string;
}) {
  const [index, setIndex] = useState(0);
  const last = cards.length - 1;

  // 빠르게 연달아 탭해도 한 장씩 넘어가도록 이전 값을 기준으로 바꾼다.
  const step = (delta: number) => setIndex((i) => Math.max(0, Math.min(last, i + delta)));

  return (
    <main
      className={`relative flex min-h-dvh flex-1 select-none flex-col ${TONES[tone]}`}
      aria-roledescription="스토리"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="relative z-20 flex items-center gap-3 px-4 pt-4">
        <div className="flex flex-1 gap-1" aria-label={`${cards.length}장 중 ${index + 1}번째`}>
          {cards.map((_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              <span className={`block h-full rounded-full bg-white transition-[width] duration-300 ${i <= index ? "w-full" : "w-0"}`} />
            </span>
          ))}
        </div>
        <Link href={closeHref} aria-label="리캡 닫기" className="-mr-1 px-1 text-[22px] leading-none font-bold">
          ×
        </Link>
      </div>

      {/* 화면 왼쪽 1/3은 이전 장, 나머지는 다음 장. 장 안의 버튼은 이 위에 떠 있다. */}
      <button
        type="button"
        aria-label="이전 장"
        className="absolute inset-y-0 left-0 z-0 w-1/3 cursor-default"
        onClick={() => step(-1)}
      />
      <button
        type="button"
        aria-label="다음 장"
        className="absolute inset-y-0 right-0 z-0 w-2/3 cursor-default"
        onClick={() => step(1)}
      />

      <section key={index} className="pointer-events-none relative z-10 flex flex-1 flex-col px-6 pt-8 pb-8">
        {cards[index]}
      </section>

      {index < last && (
        <p className="pointer-events-none relative z-10 pb-6 text-center text-[12px] text-white/70">탭해서 다음 장 보기</p>
      )}
    </main>
  );
}

/** 장 안에서 눌러야 하는 것(버튼, 링크)은 이 안에 넣는다. 탭 넘김보다 위에 뜬다. */
export function Tappable({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`pointer-events-auto ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[13px] font-bold text-white/80">{children}</p>;
}

export function Headline({ children }: { children: ReactNode }) {
  return <h2 className="mt-2 text-[22px] leading-snug font-extrabold break-keep">{children}</h2>;
}
