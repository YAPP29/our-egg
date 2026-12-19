// 하루 주제 하나를 있었던 일 → 반성할 점 → 이어갈 점 순서로 묻는다.
export const LAST_DAY = 5;

export const TOPICS: Record<number, string> = {
  1: "올해 가장 기뻤던 일",
  2: "올해 가장 힘들었던 일",
  3: "올해 가장 잘한 선택",
  4: "올해 나를 버티게 한 사람",
  5: "내년의 나에게",
};

export const STEP_LABELS = ["있었던 일", "반성할 점", "이어갈 점"] as const;

export function questionOf(day: number, step: number): string {
  const topic = TOPICS[day] ?? TOPICS[LAST_DAY];
  if (step === 1) {
    // 주제 뒤에 "은 무엇이었나요?"를 붙이면 어색한 날
    if (day === 4) return `${topic}은 누구였나요?`;
    if (day === 5) return `${topic} 하고 싶은 말은 무엇인가요?`;
    return `${topic}은 무엇이었나요?`;
  }
  if (step === 2) return "그때로 돌아가면 다르게 하고 싶은 건?";
  return "이 경험에서 내년에도 가져갈 건?";
}

// '우리들의 알 제안': AI 호출이 실패하거나 느릴 때 쓰는 미리 써 둔 문장
export const FALLBACK_SUGGESTIONS = [
  { label: "커리어", text: "이직, 취준, 야근으로 버거웠던 때가 있었나요?" },
  { label: "건강", text: "아팠거나 체력이 바닥났던 시기는요?" },
  { label: "관계", text: "가까운 사람과 멀어지거나 가까워진 순간은요?" },
];
