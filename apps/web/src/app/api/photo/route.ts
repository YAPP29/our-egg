import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

// 회고 사진 올리기. 버킷에는 서버(service role)만 쓴다.
// 브라우저가 직접 올리게 하면 모임원이 아닌 사람도 올릴 수 있어서 여기서 확인하고 올린다.
const BUCKET = "photos";
const MAX_BYTES = 5 * 1024 * 1024;

// 브라우저가 알려 주는 형식은 믿지 않고 파일 앞부분으로 형식을 가린다.
function extOf(head: Uint8Array): { ext: string; type: string } | null {
  const at = (bytes: number[], from = 0) => bytes.every((b, i) => head[from + i] === b);
  if (at([0xff, 0xd8, 0xff])) return { ext: "jpg", type: "image/jpeg" };
  if (at([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ext: "png", type: "image/png" };
  if (at([0x47, 0x49, 0x46, 0x38])) return { ext: "gif", type: "image/gif" };
  if (at([0x52, 0x49, 0x46, 0x46]) && at([0x57, 0x45, 0x42, 0x50], 8)) return { ext: "webp", type: "image/webp" };
  return null;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return fail(500, "서버 설정이 비어 있어요.");
  const admin = createClient(url, key, { auth: { persistSession: false } });

  const token = request.cookies.get("egg_token")?.value;
  if (!token) return fail(401, "로그인이 풀렸어요. 다시 로그인해 주세요.");
  const { data: auth } = await admin.auth.getUser(token);
  if (!auth.user) return fail(401, "로그인이 풀렸어요. 다시 로그인해 주세요.");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const code = form?.get("code");
  if (!(file instanceof File) || typeof code !== "string" || !code) {
    return fail(400, "사진을 받지 못했어요. 다시 골라 주세요.");
  }

  const { data: group } = await admin.from("groups").select("id").eq("code", code).maybeSingle();
  const { data: member } = group
    ? await admin.from("members").select("user_id").eq("group_id", group.id).eq("user_id", auth.user.id).maybeSingle()
    : { data: null };
  if (!group || !member) return fail(403, "이 모임의 모임원만 사진을 올릴 수 있어요.");

  if (file.size > MAX_BYTES) return fail(413, "사진이 5MB보다 커요. 더 작은 사진을 골라 주세요.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = extOf(bytes.subarray(0, 12));
  if (!kind) return fail(415, "사진 파일이 아니에요. JPG, PNG, WEBP, GIF 중에서 골라 주세요.");

  // 공개 버킷이라 주소를 아는 사람은 누구나 열 수 있다. 그래서 경로를 추측할 수 없게 만든다.
  const path = `${group.id}/${randomUUID()}.${kind.ext}`;
  const { error } = await admin.storage.from(BUCKET).upload(path, bytes, { contentType: kind.type });
  if (error) return fail(500, "사진을 올리지 못했어요. 다시 골라 주세요.");

  return Response.json({ url: admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl });
}
