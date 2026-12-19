import type { EggVariant } from "@/lib/hatch";

// 알 그림. 10 알 깨기와 11 부화 결과에서 같이 쓴다.
const FILL: Record<EggVariant, { shell: string; spot: string }> = {
  tomato: { shell: "var(--color-neutral-300)", spot: "var(--color-white)" },
  pine: { shell: "var(--color-neutral-200)", spot: "var(--color-neutral-400)" },
  butter: { shell: "var(--color-neutral-100)", spot: "var(--color-neutral-300)" },
};

// 금은 하루에 1줄씩 위에서부터 생긴다.
const CRACKS = [
  "M44 16 L38 34 L50 44",
  "M50 44 L66 52 L60 66",
  "M38 34 L22 48 L28 64",
  "M60 66 L54 86",
  "M28 64 L36 84",
];

// 마지막 날 두드릴 때 더 벌어지는 금. 한 번 두드릴 때마다 하나씩.
const TAP_CRACKS = [
  "M66 52 L80 46",
  "M22 48 L12 56",
  "M54 86 L46 98 L58 104",
  "M36 84 L30 96",
  "M48 4 L46 14 M44 16 L56 22",
];

const SHELL = "M48 4C26 4 8 40 8 68c0 24 18 38 40 38s40-14 40-38C88 40 70 4 48 4Z";

export function EggArt({
  variant,
  cracks,
  tapCracks = 0,
  size = 120,
  className,
}: {
  variant: EggVariant;
  cracks: number;
  tapCracks?: number;
  size?: number;
  className?: string;
}) {
  const c = FILL[variant];
  return (
    <svg
      width={size}
      height={Math.round(size * 1.15)}
      viewBox="0 0 96 110"
      className={className}
      role="img"
      aria-label={`금 ${cracks}줄 간 알`}
    >
      <path d={SHELL} fill={c.shell} stroke="var(--color-neutral-900)" strokeWidth="3" />
      <circle cx="30" cy="56" r="5" fill={c.spot} opacity="0.9" />
      <circle cx="66" cy="78" r="7" fill={c.spot} opacity="0.9" />
      <circle cx="58" cy="30" r="3.5" fill={c.spot} opacity="0.9" />
      {CRACKS.slice(0, cracks).map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--color-neutral-900)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {TAP_CRACKS.slice(0, tapCracks).map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--color-neutral-900)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** 깨진 알 껍데기 두 조각. 부화 결과 화면에서 쓴다. */
export function HatchedShell({ variant, size = 160 }: { variant: EggVariant; size?: number }) {
  const c = FILL[variant];
  return (
    <svg width={size} height={Math.round(size * 0.6)} viewBox="0 0 160 96" role="img" aria-label="깨진 알 껍데기">
      <path d="M10 60 C10 30 34 8 62 8 L70 26 L58 38 L72 52 L62 64 Z" fill={c.shell} stroke="var(--color-neutral-900)" strokeWidth="3" strokeLinejoin="round" transform="rotate(-14 40 40)" />
      <path d="M150 60 C150 30 126 8 98 8 L92 24 L104 36 L90 50 L100 64 Z" fill={c.shell} stroke="var(--color-neutral-900)" strokeWidth="3" strokeLinejoin="round" transform="rotate(14 120 40)" />
      <path d="M20 70 Q80 100 140 70 L136 88 Q80 104 24 88 Z" fill={c.shell} stroke="var(--color-neutral-900)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
