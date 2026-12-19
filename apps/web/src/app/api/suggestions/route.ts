import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { FALLBACK_SUGGESTIONS, TOPICS } from "@/data/questions";

// '우리들의 알 제안': 그날 주제만 보내고 개인 정보는 보내지 않는다.
// 주제가 다섯 개뿐이라 한 번 만든 문장을 다시 써서 호출 수를 묶어 둔다.
type Suggestion = { label: string; text: string };
const cache = new Map<number, Promise<Suggestion[]>>();

const format = jsonSchemaOutputFormat({
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: { label: { type: "string" }, text: { type: "string" } },
        required: ["label", "text"],
        additionalProperties: false,
      },
    },
  },
  required: ["suggestions"],
  additionalProperties: false,
} as const);

async function suggest(day: number): Promise<Suggestion[]> {
  const response = await new Anthropic().messages.parse(
    {
      model: "claude-opus-5-5",
      max_tokens: 2000,
      output_config: { effort: "low", format },
      messages: [
        {
          role: "user",
          content: `친구들과 함께 쓰는 연말 회고 서비스에서 오늘의 주제는 "${TOPICS[day]}"이에요.
무엇을 쓸지 막막한 사람이 자기 경험을 떠올리게 돕는 질문을 정확히 3개 만들어 주세요.
- label: 서로 다른 생각할 거리. 6자 이내 명사 (예: ${FALLBACK_SUGGESTIONS.map((s) => s.label).join(", ")})
- text: 40자 이내의 다정한 해요체 질문 한 문장 (예: "${FALLBACK_SUGGESTIONS[0].text}")`,
        },
      ],
    },
    { timeout: 8000, maxRetries: 0 },
  );
  const suggestions = (response.parsed_output?.suggestions ?? []).filter((s) => s.label && s.text);
  if (response.stop_reason !== "end_turn" || suggestions.length < 3) throw new Error("제안 문장이 모자라요");
  return suggestions.slice(0, 3);
}

export async function GET(request: Request) {
  const day = Number(new URL(request.url).searchParams.get("day"));
  if (!TOPICS[day]) return Response.json({ error: "없는 날이에요." }, { status: 400 });
  try {
    if (!cache.has(day)) cache.set(day, suggest(day));
    return Response.json(await cache.get(day));
  } catch (error) {
    // 키가 없거나, 느리거나, 실패하면 미리 써 둔 문장을 준다.
    cache.delete(day);
    console.error("우리들의 알 제안 실패", error instanceof Error ? error.message : error);
    return Response.json(FALLBACK_SUGGESTIONS);
  }
}
