import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

// 휴대폰 폭 화면 틀
export function Screen({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col gap-4 px-5 py-8">{children}</main>;
}

export function PrimaryButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`h-12 w-full rounded-xl bg-neutral-900 text-[15px] font-bold text-white disabled:opacity-40 ${className}`}
    />
  );
}

export function GhostButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`h-12 w-full rounded-xl border-2 border-neutral-900 text-[15px] font-bold text-neutral-900 disabled:opacity-40 ${className}`}
    />
  );
}

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-neutral-600">
      {label}
      <input
        {...props}
        className="h-12 rounded-xl border-2 border-neutral-300 px-3 text-[15px] font-normal text-neutral-900 outline-none focus:border-neutral-900"
      />
    </label>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <p className="text-[13px] text-red-600">{children}</p>;
}
