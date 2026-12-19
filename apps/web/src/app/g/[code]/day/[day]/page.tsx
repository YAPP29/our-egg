"use client";

// 05 오늘의 회고 · 3단계 질문: 있었던 일 → 반성할 점 → 이어갈 점
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useGroup, useUser } from "@/lib/hooks";
import { FALLBACK_SUGGESTIONS, STEP_LABELS, TOPICS, questionOf } from "@/data/questions";
import { ErrorText, PrimaryButton, Screen } from "@/components/ui";

export default function DayPage() {
  const params = useParams<{ code: string; day: string }>();
  const code = params.code;
  const day = Number(params.day);
  const user = useUser();
  const router = useRouter();
  const { group } = useGroup(code, user);
  const [step, setStep] = useState(1);
  const [texts, setTexts] = useState<Record<number, string>>({ 1: "", 2: "", 3: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // 이미 쓴 답이 있으면 불러온다
  useEffect(() => {
    if (!user || !group) return;
    supabase
      .from("answers").select("step, body").eq("group_id", group.id).eq("user_id", user.id).eq("day", day)
      .then(({ data }) => {
        if (!data?.length) return;
        setTexts((t) => ({ ...t, ...Object.fromEntries(data.map((a) => [a.step, a.body])) }));
      });
  }, [user, group?.id, day]); // eslint-disable-line react-hooks/exhaustive-deps

  async function next() {
    if (!user || !group) return;
    const body = texts[step].trim();
    if (!body) return setError("한두 줄이면 충분해요. 조금만 써 주세요.");
    setError("");
    setBusy(true);
    const { error } = await supabase.from("answers").upsert(
      { group_id: group.id, user_id: user.id, day, step, body },
      { onConflict: "group_id,user_id,day,step" },
    );
    setBusy(false);
    if (error) return setError("저장하지 못했어요. 다시 눌러 주세요.");
    if (step < 3) setStep(step + 1);
    else router.replace(`/g/${code}/day/${day}/answers`);
  }

  if (!group || !user) return <Screen><p className="mt-20 text-center text-neutral-500">불러오는 중이에요</p></Screen>;

  return (
    <Screen>
      <p className="text-[13px] font-semibold text-neutral-500">DAY {day} · {TOPICS[day]}</p>
      <div className="flex gap-2">
        {STEP_LABELS.map((label, i) => (
          <button
            key={label}
            onClick={() => i + 1 < step && setStep(i + 1)}
            className={`rounded-lg border-2 px-3 py-1.5 text-[13px] font-bold ${
              step === i + 1 ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 text-neutral-500"
            }`}
          >
            {"①②③"[i]} {label}
          </button>
        ))}
      </div>
      <h1 className="text-[22px] font-extrabold leading-snug">{questionOf(day, step)}</h1>
      <textarea
        value={texts[step]}
        onChange={(e) => setTexts({ ...texts, [step]: e.target.value })}
        placeholder="한두 줄이면 충분해요"
        maxLength={500}
        className="h-36 resize-none rounded-xl border-2 border-neutral-300 p-3 text-[15px] outline-none focus:border-neutral-900"
      />
      {step === 1 && (
        <>
          <p className="text-[13px] font-bold">우리들의 알 제안 · 누르면 입력창에 들어가요</p>
          <ul className="flex flex-col gap-2">
            {FALLBACK_SUGGESTIONS.map((s) => (
              <li key={s.label}>
                <button
                  onClick={() => setTexts({ ...texts, 1: texts[1] ? `${texts[1]} ${s.label}: ` : `${s.label}: ` })}
                  className="w-full rounded-xl border-2 border-neutral-200 p-3 text-left text-[14px] leading-snug"
                >
                  <b>{s.label}</b> · {s.text}
                </button>
              </li>
            ))}
          </ul>
          <div className="rounded-xl bg-neutral-100 p-3 text-[13px] leading-relaxed text-neutral-600">
            <p className="font-bold">이어서 물어볼 질문</p>
            <p>② {questionOf(day, 2)}</p>
            <p>③ {questionOf(day, 3)}</p>
          </div>
        </>
      )}
      <div className="flex-1" />
      <ErrorText>{error}</ErrorText>
      <PrimaryButton onClick={next} disabled={busy}>
        {busy ? "저장하는 중이에요" : step < 3 ? "다음 질문 →" : "다 썼어요 · 친구 답 보기"}
      </PrimaryButton>
    </Screen>
  );
}
