import type { VoteResult } from "@/lib/store";

export function VoteBars({ bars }: { bars: VoteResult["bars"] }) {
  return (
    <ul className="flex flex-col gap-[17px]">
      {bars.map((b) => {
        const top = b.count === bars[0].count;
        return (
          <li key={b.memberId} className="flex items-center gap-2.5 text-[16px] font-bold leading-[19px]">
            <span className="w-[68px] shrink-0 truncate">{b.name}</span>
            <span aria-hidden className={`flex flex-1 flex-wrap gap-1 ${top ? "text-dot" : "text-sub"}`}>
              {Array.from({ length: b.count }, (_, i) => (
                <span key={i} className="size-3.5 rounded-full bg-current" />
              ))}
            </span>
            <span className={`shrink-0 tabular-nums ${top ? "text-award" : "text-sub"}`}>{b.count}표</span>
          </li>
        );
      })}
    </ul>
  );
}
