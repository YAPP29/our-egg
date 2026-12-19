// 15 내 유형 장의 "콕콕 인사이트" 한 단락.
// 요청: { typeId: TypeId, summary: string }
// 응답: { text: string, source: "ai" | "fallback" }
// 키가 없거나, 실패하거나, 3초를 넘기면 유형별로 미리 써 둔 문장을 돌려준다. 시연 중에 화면이 멈추면 안 되기 때문이다.

import { fallbackInsight, getType, isTypeId } from "@/lib/hatch";

const MODEL = "claude-haiku-5-5";
const TIMEOUT_MS = 3000;
const MAX_SUMMARY = 1200;
const API_URL = "https://api.anthropic.com/v1/messages";

const SYSTEM = `너는 연말 회고 서비스 '콕콕'의 인사이트 작가다.
친구들과 일주일 동안 한 해를 돌아본 사람에게, 판정된 유형과 답 요약을 보고 한국어로 2~3문장을 쓴다.
- 친구가 건네는 말처럼 따뜻하고 구체적으로, 존댓말(~요)로 쓴다.
- 요약에 나온 낱말이나 일을 하나 이상 짚는다. 없는 사실을 지어내지 않는다.
- 마지막 문장은 내년을 향한 가벼운 한마디로 끝낸다.
- 제목, 따옴표, 이모지, 목록 없이 문장만 쓴다.`;

function fallback(typeId: Parameters<typeof fallbackInsight>[0]) {
  return Response.json({ text: fallbackInsight(typeId), source: "fallback" });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON 형식이 아니에요" }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "요청 형식이 맞지 않아요" }, { status: 400 });
  }
  const { typeId, summary } = body as Record<string, unknown>;
  if (!isTypeId(typeId)) {
    return Response.json({ error: "알 수 없는 유형이에요" }, { status: 400 });
  }
  const text = typeof summary === "string" ? summary.slice(0, MAX_SUMMARY).trim() : "";

  if (!process.env.ANTHROPIC_API_KEY || !text) return fallback(typeId);

  const type = getType(typeId);
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM,
        messages: [{ role: "user", content: `유형: ${type.name} (${type.tagline})\n답 요약:\n${text}` }],
      }),
      // 3초 안에 안 오면 대비 문장으로 넘어간다.
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`insight: API error ${res.status}`);
      return fallback(typeId);
    }
    const data: unknown = await res.json();
    if (typeof data !== "object" || data === null) return fallback(typeId);
    const { stop_reason, content } = data as { stop_reason?: unknown; content?: unknown };
    if (stop_reason === "refusal" || !Array.isArray(content)) return fallback(typeId);
    const out = content
      .flatMap((b: unknown) =>
        typeof b === "object" && b !== null && "type" in b && b.type === "text" && "text" in b && typeof b.text === "string"
          ? [b.text]
          : [],
      )
      .join("")
      .trim();
    if (!out) return fallback(typeId);
    return Response.json({ text: out, source: "ai" });
  } catch (error) {
    console.error("insight: 호출 실패", error);
    return fallback(typeId);
  }
}
