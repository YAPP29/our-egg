// 콕콕 인사이트의 대비 문장. AI 호출이 없거나 실패하거나 늦을 때 이 문장을 보여 준다.
// 화면은 불러오는 동안에도 이 문장을 먼저 띄운다.

import { TYPES, type TypeId } from "./types";

export const FALLBACK_INSIGHTS: Record<TypeId, string> = {
  recovery:
    "올해 넘어진 날이 적지 않았지만, 매번 다시 일어나는 쪽을 골랐어요. 아팠던 기억보다 버틴 힘이 더 오래 남을 거예요. 내년엔 힘들 때 조금 더 일찍 쉬어 가도 괜찮아요.",
  people:
    "올해를 버티게 한 건 결국 사람이었어요. 고마운 얼굴이 많다는 건 그만큼 마음을 많이 나눴다는 뜻이에요. 내년엔 그 고마움을 말로 한 번 더 전해 보면 어떨까요.",
  routine:
    "흔들리는 날에도 하던 걸 이어 간 한 해였어요. 대단한 한 방보다 매일의 작은 반복이 지금의 나를 만들었어요. 내년엔 쉬는 날도 루틴에 넣어 보세요.",
  romantic:
    "한 해를 사진과 순간으로 꼼꼼히 모았어요. 남들이 지나친 장면을 붙잡아 두는 게 당신의 힘이에요. 내년에도 좋아하는 순간을 아끼지 말고 남겨 두세요.",
  growth:
    "올해는 넘어지면서도 앞으로 나아간 해였어요. 떨어진 경험까지 다 배움으로 바꿔 왔다는 게 답 곳곳에 보여요. 내년엔 빨리 크는 것보다 크는 과정을 즐겨 보세요.",
  free:
    "계획보다 마음이 이끄는 대로 움직인 한 해였어요. 즉흥적인 선택이 생각보다 좋은 장면을 많이 만들어 줬어요. 내년에도 그 가벼움을 잃지 마세요.",
  homebody:
    "밖보다 안에서 나를 채운 한 해였어요. 혼자 있는 시간을 잘 쓰는 건 생각보다 어려운 재능이에요. 내년엔 그 아늑함에 좋아하는 사람 한 명을 초대해 보세요.",
  explorer:
    "올해는 처음 해 보는 일이 유난히 많았어요. 낯선 곳에 먼저 발을 디딘 경험이 다음 도전을 쉽게 만들어 줄 거예요. 내년에도 새로운 문을 하나씩 열어 보세요.",
};

export function fallbackInsight(typeId: TypeId): string {
  return FALLBACK_INSIGHTS[typeId];
}

export function isTypeId(value: unknown): value is TypeId {
  return typeof value === "string" && TYPES.some((t) => t.id === value);
}
