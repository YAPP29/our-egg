// 콕 찌르기와 하루의 끝 투표 규칙. 화면과 서버가 같은 함수를 쓴다.

export const POKE_LIMIT = 3;
/** 나를 빼고 고를 사람이 둘은 있어야 투표가 된다. */
export const MIN_VOTE_MEMBERS = 3;
export const PREVIEW_LENGTH = 30;

export function remainingPokes(used: number): number {
  return Math.max(0, POKE_LIMIT - used);
}

export function previewAnswer(text: string): string {
  const chars = [...text.replace(/\s+/g, " ").trim()];
  return chars.length > PREVIEW_LENGTH
    ? `${chars.slice(0, PREVIEW_LENGTH).join("")}…`
    : chars.join("");
}

export type VoteLock = "closed" | "few-members" | "no-answer" | null;

export function voteLock(closed: boolean, memberCount: number, answered: boolean): VoteLock {
  if (closed) return "closed";
  if (memberCount < MIN_VOTE_MEMBERS) return "few-members";
  if (!answered) return "no-answer";
  return null;
}

export type Tally = { memberId: string; count: number; percent: number };

/** 표가 많은 순서. 같은 표면 모임에 들어온 순서를 지킨다. */
export function tallyVotes(targetIds: string[], memberIds: string[]): Tally[] {
  return memberIds
    .map((memberId) => {
      const count = targetIds.filter((id) => id === memberId).length;
      const percent = targetIds.length ? Math.round((count / targetIds.length) * 100) : 0;
      return { memberId, count, percent };
    })
    .sort((a, b) => b.count - a.count);
}
