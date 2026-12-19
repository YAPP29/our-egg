import Link from "next/link";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { Snow } from "./snow";

// 휴대폰 폭 화면 틀. 눈 내리는 하늘은 위에 붙이고, 긴 화면은 아래가 흰색으로 이어진다.
export function Screen({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate mx-auto flex min-h-dvh w-full max-w-[420px] flex-col gap-4 bg-white bg-[url(/design/bg.webp)] bg-[length:100%_auto] bg-top bg-no-repeat px-5 pb-9 pt-8">
      <Snow />
      {children}
    </main>
  );
}

/** 가운데 제목, 왼쪽 뒤로 가기, 오른쪽 작은 글자(DAY 2, 기록 보기) */
export function Header({ title, back, right }: { title: ReactNode; back?: string; right?: ReactNode }) {
  return (
    <header className="grid h-6 grid-cols-[1fr_auto_1fr] items-center">
      {back ? (
        <Link href={back} aria-label="뒤로 가기" className="-my-2 -ml-2 justify-self-start px-2 text-[32px] leading-10">
          ‹
        </Link>
      ) : (
        <span />
      )}
      <p className="text-[16px] font-bold">{title}</p>
      <div className="justify-self-end text-[12px] font-bold">{right}</div>
    </header>
  );
}

/** 흰 카드 */
export const cardClass = "rounded-2xl border border-line bg-white p-5";

export function PrimaryButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`h-[52px] w-full rounded-xl bg-button text-[16px] font-bold text-white disabled:opacity-40 ${className}`}
    />
  );
}

export function GhostButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`h-[52px] w-full rounded-xl bg-brand-soft text-[16px] font-bold text-brand disabled:opacity-40 ${className}`}
    />
  );
}

export function Field({
  label,
  hideLabel = false,
  className = "h-12 rounded-xl px-4",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hideLabel?: boolean }) {
  return (
    <label className="flex flex-col gap-2.5 text-[16px] font-bold">
      <span className={hideLabel ? "sr-only" : ""}>{label}</span>
      <input
        {...props}
        className={`w-full bg-white text-[16px] font-normal text-ink outline-none placeholder:text-sub/85 focus:ring-2 focus:ring-brand ${className}`}
      />
    </label>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="text-[13px] text-red-600">{children}</p>;
}
