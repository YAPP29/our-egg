"use client";

// 인스타 스토리처럼 넘겨 보는 리캡 틀. 14·15 개인 리캡과 16 그룹 리캡이 같이 쓴다.
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { GhostButton, Screen } from "@/components/ui";
import { ShareButton } from "./share-button";

/** 한 장의 내용과, 그 장의 '이 장 공유'로 나가는 문구 */
export type StoryCard = { body: ReactNode; text: string };

export function Story({
  cards,
  title,
  closeHref,
  nextLabel,
  end,
}: {
  cards: StoryCard[];
  title: string;
  closeHref: string;
  nextLabel: string;
  /** 마지막 장의 오른쪽 버튼 */
  end: { href: string; label: string };
}) {
  const [index, setIndex] = useState(0);
  const last = cards.length - 1;

  // 빠르게 연달아 탭해도 한 장씩 넘어가도록 이전 값을 기준으로 바꾼다.
  const step = (delta: number) => setIndex((i) => Math.max(0, Math.min(last, i + delta)));

  return (
    <Screen>
      <div
        className="relative flex flex-1 select-none flex-col"
        role="group"
        aria-roledescription="스토리"
        aria-label={title}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <header className="relative z-20 flex h-6 items-center gap-3 text-[16px] font-bold">
          <p className="min-w-0 flex-1 truncate">{title}</p>
          <p className="shrink-0">
            {index + 1} / {cards.length}
          </p>
          <Link href={closeHref} aria-label="리캡 닫기" className="-my-2 -mr-2 px-2 text-[24px] leading-10">
            ×
          </Link>
        </header>
        <div className="mt-5 flex justify-center gap-3" aria-hidden>
          {cards.map((_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full ${i <= index ? "bg-navy" : "bg-white"}`} />
          ))}
        </div>

        {/* 화면 왼쪽 1/3은 이전 장, 나머지는 다음 장. 장 안의 버튼은 이 위에 떠 있다. */}
        <button
          type="button"
          aria-label="이전 장"
          className="absolute inset-y-0 -left-5 z-0 w-1/3 cursor-default"
          onClick={() => step(-1)}
        />
        <button
          type="button"
          aria-label="다음 장"
          className="absolute inset-y-0 -right-5 z-0 w-2/3 cursor-default"
          onClick={() => step(1)}
        />

        <section key={index} className="pointer-events-none relative z-10 flex flex-1 flex-col pb-8 pt-8">
          {cards[index].body}
        </section>

        <div className="relative z-10 grid grid-cols-2 gap-3.5">
          <ShareButton
            key={index}
            title={title}
            text={cards[index].text}
            className="h-[52px] w-full rounded-xl bg-button text-[16px] font-bold text-white"
          />
          {index < last ? (
            <GhostButton type="button" onClick={() => step(1)} className="text-ink!">
              {nextLabel}
            </GhostButton>
          ) : (
            <Link href={end.href} className="flex h-[52px] items-center justify-center rounded-xl bg-brand-soft text-[16px] font-bold">
              {end.label}
            </Link>
          )}
        </div>
      </div>
    </Screen>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[16px] text-sub">{children}</p>;
}

export function Headline({ children }: { children: ReactNode }) {
  return <h2 className="mt-2 break-keep text-[28px] font-bold leading-snug">{children}</h2>;
}

/** 토닥을 가장 많이 받은 답 카드 */
export function PatCard({ caption, text, pats }: { caption: string; text: string; pats: number }) {
  return (
    <figure className="mt-6 rounded-2xl bg-white p-5 shadow-soft">
      <figcaption className="text-[12px] font-bold text-brand">{caption}</figcaption>
      <blockquote className="mt-2 break-keep text-[16px] font-medium leading-relaxed">{text}</blockquote>
      <p className="mt-3 text-[16px] text-sub">
        <span className="text-brand" aria-hidden>
          ♥
        </span>{" "}
        토닥 {pats}
      </p>
    </figure>
  );
}
