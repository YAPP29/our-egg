import { FALLBACK_SUGGESTIONS, TOPICS } from "@/data/questions";

// '우리들의 알 제안': 그날 주제만 보내고 개인 정보는 보내지 않는다.
// 주제가 다섯 개뿐이라 한 번 만든 문장을 다시 써서 호출 수를 묶어 둔다.
type Suggestion = { label: string; text: string };
const cache = new Map<number, Promise<Suggestion[]>>();

const MODEL = "nvidia/nemotron-3.5-super-vl:free";

const schema = {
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
} as const;

// OpenRouter를 거쳐 부른다. 키는 서버 환경 변수 OPENROUTER_API_KEY에만 둔다.
async function suggest(day: number): Promise<Suggestion[]> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY가 없어요");
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2000,
      // 추론을 켜 두면 무료 모델이 8초를 넘겨 미리 써 둔 문장만 나온다.
      reasoning: { enabled: false },
      // 기본값으로 두면 어색한 문장이 섞여 나온다.
      temperature: 0.2,
      response_format: { type: "json_schema", json_schema: { name: "suggestions", strict: true, schema } },
      messages: [
        {
          role: "user",
          content: `친구들과 함께 쓰는 연말 회고 서비스에서 오늘의 주제는 "${TOPICS[day]}"이에요.
무엇을 쓸지 막막한 사람이 자기 경험을 떠올리게 돕는 질문을 정확히 3개 만들어 주세요.
- label: 서로 다른 생각할 거리. 6자 이내 명사 (예: ${FALLBACK_SUGGESTIONS.map((s) => s.label).join(", ")})
- text: 40자 이내의 다정한 해요체 질문 한 문장 (예: "${FALLBACK_SUGGESTIONS[0].text}")`,
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter 응답 ${res.status}`);
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const parsed = JSON.parse(body.choices?.[0]?.message?.content ?? "{}") as { suggestions?: Suggestion[] };
  const suggestions = (parsed.suggestions ?? []).filter((s) => s.label && s.text);
  if (suggestions.length < 3) throw new Error("제안 문장이 모자라요");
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
