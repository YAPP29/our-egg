"use client";

// 05 오늘의 회고 · 3단계 질문: 있었던 일 → 반성할 점 → 이어갈 점
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import { currentDay } from "@/lib/day";
import { FALLBACK_SUGGESTIONS, STEP_LABELS, questionOf } from "@/data/questions";
import { LoadStatus, Notice } from "@/components/status";
import { ErrorText, Header, PrimaryButton, Screen } from "@/components/ui";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export default function DayPage() {
  const params = useParams<{ code: string; day: string }>();
  const code = params.code;
  const day = Number(params.day);
  const user = useUser();
  const router = useRouter();
  const { group, missing, failed, reload } = useGroup(code, user);
  const [step, setStep] = useState(1);
  const [texts, setTexts] = useState<Record<number, string>>({ 1: "", 2: "", 3: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggestions, setSuggestions] = useState(FALLBACK_SUGGESTIONS);
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");

  // 미리 써 둔 문장을 먼저 보여 주고, 새 제안이 오면 바꾼다. 실패하면 그대로 둔다.
  useEffect(() => {
    let alive = true;
    fetch(`/api/suggestions?day=${day}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((list: typeof FALLBACK_SUGGESTIONS) => { if (alive) setSuggestions(list); })
      .catch(() => {});
    return () => { alive = false; };
  }, [day]);

  // 이미 쓴 답이 있으면 불러온다
  useEffect(() => {
    if (!user || !group) return;
    supabase
      .from("answers").select("step, body, photo_path").eq("group_id", group.id).eq("user_id", user.id).eq("day", day)
      .then(({ data }) => {
        if (!data?.length) return;
        setTexts((t) => ({ ...t, ...Object.fromEntries(data.map((a) => [a.step, a.body])) }));
        // 불러오는 사이에 새로 고른 사진이 있으면 그쪽을 남긴다.
        const saved = data.find((a) => a.step === 1)?.photo_path as string | null | undefined;
        if (saved) setPhoto((now) => now ?? saved);
      });
  }, [user, group?.id, day]); // eslint-disable-line react-hooks/exhaustive-deps

  // 사진은 고르자마자 올리고, 받은 주소는 1단계 답을 저장할 때 같이 넣는다.
  async function pickPhoto(file: File) {
    setPhotoError("");
    if (file.size > MAX_PHOTO_BYTES) return setPhotoError("사진이 5MB보다 커요. 더 작은 사진을 골라 주세요.");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("code", code);
      const res = await fetch("/api/photo", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (res.ok && data?.url) setPhoto(data.url);
      // 서버에 닿기 전에 크기 제한에 걸리면 문구 없이 413만 온다.
      else if (res.status === 413) setPhotoError("사진이 5MB보다 커요. 더 작은 사진을 골라 주세요.");
      else setPhotoError(data?.error ?? "사진을 올리지 못했어요. 다시 골라 주세요.");
    } catch {
      setPhotoError("사진을 올리지 못했어요. 인터넷 연결을 확인하고 다시 골라 주세요.");
    } finally {
      setUploading(false);
    }
  }

  async function next() {
    if (!user || !group) return;
    if (uploading) return setError("사진을 올리는 중이에요. 끝나면 다시 눌러 주세요.");
    const body = texts[step].trim();
    if (!body) return setError("한두 줄이면 충분해요. 조금만 써 주세요.");
    setError("");
    setBusy(true);
    const { error } = await supabase.from("answers").upsert(
      // 사진은 1단계 답에만 붙는다. 2·3단계를 저장할 때는 photo_path를 건드리지 않는다.
      step === 1
        ? { group_id: group.id, user_id: user.id, day, step, body, photo_path: photo }
        : { group_id: group.id, user_id: user.id, day, step, body },
      { onConflict: "group_id,user_id,day,step" },
    );
    setBusy(false);
    if (error) return setError("저장하지 못했어요. 다시 눌러 주세요.");
    if (step < 3) setStep(step + 1);
    else router.replace(`/g/${code}/day/${day}/answers`);
  }

  if (missing) return <Screen><p className="mt-20 text-center text-sub">없는 모임이에요.</p></Screen>;
  if (!group || !user) return <LoadStatus failed={failed} reload={reload} />;
  if (!(day >= 1 && day <= currentDay(group)))
    return (
      <Screen>
        <Header title="오늘의 회고" back={`/g/${code}`} />
        <Notice>아직 열리지 않은 날이에요.</Notice>
      </Screen>
    );

  return (
    <Screen>
      <Header title="오늘의 회고" back={`/g/${code}`} right={`DAY ${day}`} />
      <div className="flex rounded-2xl bg-brand-soft p-1">
        {STEP_LABELS.map((label, i) => (
          <button
            key={label}
            onClick={() => i + 1 < step && setStep(i + 1)}
            aria-current={step === i + 1 ? "step" : undefined}
            className={`h-11 flex-1 whitespace-nowrap rounded-xl text-[16px] font-bold ${step === i + 1 ? "bg-button text-white" : "text-sub"}`}
          >
            {i + 1} {label}
          </button>
        ))}
      </div>
      <h1 className="break-keep text-[28px] font-bold leading-tight">{questionOf(day, step)}</h1>
      <textarea
        value={texts[step]}
        onChange={(e) => setTexts({ ...texts, [step]: e.target.value })}
        placeholder="친구들만 볼 수 있는 답을 적어 주세요."
        aria-label={questionOf(day, step)}
        maxLength={500}
        className="mt-2 h-36 shrink-0 resize-none rounded-2xl bg-white px-4 py-6 text-[16px] shadow-soft outline-none placeholder:text-sub focus:ring-2 focus:ring-brand"
      />
      {step === 1 && (
        <>
          {photo && (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="내가 고른 사진" className="aspect-4/3 w-full rounded-2xl object-cover shadow-soft" />
              <button
                onClick={() => { setPhoto(null); setPhotoError(""); }}
                className="absolute right-2 top-2 rounded-xl bg-button px-3 py-1.5 text-[14px] font-bold text-white"
              >
                사진 지우기
              </button>
            </div>
          )}
          <label
            className={`flex h-12 cursor-pointer items-center justify-center rounded-2xl bg-white text-[16px] font-bold shadow-soft focus-within:ring-2 focus-within:ring-brand ${uploading ? "opacity-40" : ""}`}
          >
            {uploading ? "사진을 올리는 중이에요" : photo ? "다른 사진으로 바꾸기" : "사진 올리기"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                // 같은 파일을 다시 골라도 반응하게 비운다.
                e.target.value = "";
                if (file) pickPhoto(file);
              }}
            />
          </label>
          <ErrorText>{photoError}</ErrorText>
          <div className="flex items-center justify-between">
            <p className="text-[20px] font-bold">여러분의 이야기를 적어주세요.</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/design/day-egg.webp" alt="" className="h-12 w-12 object-contain" />
          </div>
          <ul className="flex flex-col gap-3">
            {suggestions.map((s) => (
              <li key={s.label}>
                <button
                  onClick={() => setTexts({ ...texts, 1: texts[1] ? `${texts[1]} ${s.label}: ` : `${s.label}: ` })}
                  className="min-h-16 w-full break-keep rounded-2xl bg-white px-4 py-3 text-left text-[16px] leading-snug shadow-soft"
                >
                  {s.label} {s.text}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-2 text-[16px] text-sub">
            <p className="text-[14px] font-bold text-brand">이어서 돌아볼 질문</p>
            <p>② {questionOf(day, 2)}</p>
            <p>③ {questionOf(day, 3)}</p>
          </div>
        </>
      )}
      <div className="flex-1" />
      <ErrorText>{error}</ErrorText>
      <PrimaryButton onClick={next} disabled={busy}>
        {busy ? "저장하는 중이에요" : step < 3 ? "다음 질문" : "다 썼어요 · 친구 답 보기"}
      </PrimaryButton>
    </Screen>
  );
}
