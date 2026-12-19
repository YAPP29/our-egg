import type { VoteResult } from "@/lib/store";

export function VoteBars({ bars }: { bars: VoteResult["bars"] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {bars.map((b, i) => (
        <li key={b.memberId} className="flex items-center gap-2.5 text-[14px]">
          <span className="w-14 shrink-0 truncate font-bold">{b.name}</span>
          <span className="h-5 flex-1 overflow-hidden rounded bg-neutral-100">
            <span className={`block h-full rounded ${i === 0 ? "bg-neutral-900" : "bg-neutral-400"}`} style={{ width: `${b.percent}%` }} />
          </span>
          <span className="w-8 shrink-0 text-right tabular-nums text-neutral-600">{b.count}표</span>
        </li>
      ))}
    </ul>
  );
}
