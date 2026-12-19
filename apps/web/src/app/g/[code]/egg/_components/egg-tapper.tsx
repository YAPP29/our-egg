"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TAPS_TO_HATCH } from "@/lib/hatch";
import { useHatched, writeHatched } from "@/lib/hatch-state";
import { Header, Screen } from "@/components/ui";
import s from "./egg.module.css";
import { chime, crack, hop, isSoundOn, knock, meow, rumble, setSoundOn } from "./sound";

type Phase = "egg" | "shake" | "split" | "peek" | "jump" | "cat";

// 다섯 번째 탭 뒤로는 저절로 넘어간다: 진동 → 껍질 분리 → 고양이 등장 → 점프 → 착지
const NEXT: Partial<Record<Phase, [Phase, number]>> = {
  shake: ["split", 780],
  split: ["peek", 600],
  peek: ["jump", 1100],
  jump: ["cat", 600],
};

const PHASE_SOUNDS: Partial<Record<Phase, () => void>> = {
  split: crack,
  peek: () => hop(),
  jump: () => hop(1.5),
  cat: () => {
    chime();
    meow(1.05, 0.12);
  },
};

const TAP_TITLES = ["알을 톡톡 두드려 보세요", "어? 방금 꿈틀했어요", "안에서 톡톡 소리가 나요", "금이 쩍 갔어요!", "거의 다 됐어요"];
const PHASE_TITLES: Record<Exclude<Phase, "egg">, string> = {
  shake: "나온다, 나온다…",
  split: "나온다, 나온다…",
  peek: "누가 빼꼼 나왔어요",
  jump: "폴짝!",
  cat: "고양이가 태어났어요!",
};

// 금과 껍질이 같이 쓰는 지그재그. 알 그림 상자에 대한 %다.
const EDGE = [[-4, 47.5], [5, 44], [13, 50], [22, 43.2], [31, 49.6], [40, 42.6], [50, 50.4], [59, 43], [67, 49.2], [76, 43.4], [85, 50], [94, 44.6], [104, 48]];
const BACK_EDGE = [[3, 47], [10, 40.5], [18, 44.5], [27, 38.6], [36, 43.6], [45, 38], [54, 43.4], [63, 38.4], [72, 44], [81, 39.2], [89, 44.4], [95.5, 41], [97, 47]];
const polygon = (points: number[][]) => `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(",")})`;
const REVERSED = [...EDGE].reverse();
const LID = polygon([[-10, -10], [110, -10], ...REVERSED]);
const FRONT = polygon([[-10, 110], [110, 110], ...REVERSED]);
const BACK = polygon([...BACK_EDGE, [97, 60], [3, 60]]);

// 가운데에서 양쪽으로 뻗는 큰 금 둘과, 두드릴수록 늘어나는 잔금
const MAIN_PROGRESS = [0, 0.3, 0.54, 0.8, 1];
const CRACKS: { points: number[][]; at?: number }[] = [
  { points: EDGE.slice(0, 7).reverse() },
  { points: EDGE.slice(6) },
  { points: [[50, 50.4], [52, 55.4]], at: 1 },
  { points: [[40, 42.6], [37, 37], [40.5, 32.5]], at: 2 },
  { points: [[67, 49.2], [70, 55], [66.5, 60], [69, 64]], at: 3 },
  { points: [[22, 43.2], [19.5, 38], [23, 34]], at: 3 },
  { points: [[85, 50], [88, 55.5], [85.5, 60]], at: 4 },
  { points: [[31, 49.6], [28, 55], [31.5, 59.5], [29, 63]], at: 4 },
];

function Cracks({ count }: { count: number }) {
  return (
    <svg viewBox="0 0 690 854" className={s.cracks} aria-hidden>
      {CRACKS.map(({ points, at }) => {
        const shown = at === undefined ? MAIN_PROGRESS[count] : count >= at ? 1 : 0;
        const d = `M${points.map(([x, y]) => `${x * 6.9} ${y * 8.54}`).join("L")}`;
        return <path key={d} d={d} pathLength={1} style={{ strokeDashoffset: 1 - shown, opacity: shown ? 1 : 0 }} />;
      })}
    </svg>
  );
}

export function EggTapper({
  code,
  groupName,
  cracks,
  hatchDay,
}: {
  code: string;
  groupName: string;
  /** 회고를 마친 날 수만큼 생긴 금. 부화 날 전에 보여 준다 */
  cracks: number;
  /** 서버 시연 시계 기준으로 부화 시간이 됐는지 */
  hatchDay: boolean;
}) {
  const router = useRouter();
  const hatched = useHatched();
  const hatchHref = `/g/${code}/hatch`;
  const [taps, setTaps] = useState(0);
  const [pets, setPets] = useState(0);
  const [phase, setPhase] = useState<Phase>("egg");
  // 이 화면에서 방금 깬 건지, 들어올 때 이미 깨져 있던 건지 구분한다.
  const [brokeHere, setBrokeHere] = useState(false);
  // '바로 깨기'를 누르면 부화 날이 아니어도 두드릴 수 있다.
  const [openedEarly, setOpenedEarly] = useState(false);
  const growing = !hatchDay && !openedEarly;
  // 이 컴포넌트는 데이터를 받은 뒤 브라우저에서만 그려져서 저장소를 바로 읽어도 된다.
  const [sound, setSound] = useState(isSoundOn);

  useEffect(() => {
    if (hatched && !brokeHere) router.replace(hatchHref);
  }, [hatched, brokeHere, router, hatchHref]);

  useEffect(() => {
    const next = NEXT[phase];
    if (!next) return;
    const t = setTimeout(() => {
      setPhase(next[0]);
      PHASE_SOUNDS[next[0]]?.();
    }, next[1]);
    return () => clearTimeout(t);
  }, [phase]);

  function onTap() {
    if (growing || phase !== "egg") return;
    const next = taps + 1;
    const last = next >= TAPS_TO_HATCH;
    navigator.vibrate?.(last ? [60, 40, 60, 40, 120] : 30);
    setTaps(next);
    knock(next);
    if (last) {
      rumble();
      setPhase("shake");
      setBrokeHere(true);
      writeHatched(true);
    }
  }

  function pet() {
    setPets(pets + 1);
    meow(0.92 + Math.random() * 0.38);
  }

  function toggleSound() {
    setSoundOn(!sound);
    setSound(!sound);
    if (!sound) knock(1);
  }

  function reset() {
    writeHatched(false);
    setTaps(0);
    setPets(0);
    setPhase("egg");
  }

  if (hatched === null || (hatched && !brokeHere)) {
    return (
      <Screen>
        <p role="status" className="mt-20 text-center text-sub">알을 불러오는 중이에요</p>
      </Screen>
    );
  }

  const whole = phase === "egg" || phase === "shake";
  const left = TAPS_TO_HATCH - taps;
  const title = growing ? "알이 자라는 중이에요" : phase === "egg" ? TAP_TITLES[taps] : PHASE_TITLES[phase];
  const hint = growing
    ? `지금은 금 ${cracks}줄. 회고를 마칠 때마다 1줄씩 늘어나요`
    : phase === "cat"
      ? pets ? `${pets}번 쓰다듬었어요` : "고양이를 쓰다듬어 보세요"
      : phase !== "egg" ? "" : taps === 0 ? "점 다섯 개가 다 차면 깨어나요" : left === 1 ? "딱 한 번만 더!" : `${left}번 더 두드리면 깨져요`;

  return (
    <Screen>
      <Header
        title={groupName}
        back={`/g/${code}`}
        right={
          growing ? (
            <button type="button" onClick={() => setOpenedEarly(true)} className="-m-2 p-2">바로 깨기</button>
          ) : (
            <button type="button" onClick={toggleSound} aria-pressed={sound} className="-m-2 p-2">{sound ? "소리 켜짐" : "소리 꺼짐"}</button>
          )
        }
      />

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="text-[16px] font-bold text-brand">{growing ? "12월 24일에 깰 수 있어요" : "12월 24일 · 마지막 날"}</p>
        <h1 aria-live="polite" className="mt-3.5 text-[28px] font-bold leading-snug">{title}</h1>

        <div className={`${s.stage} mt-14`} data-phase={phase}>
          {whole ? (
            <button
              key={`${phase}${taps}`}
              type="button"
              onClick={onTap}
              aria-label="알 두드리기"
              style={{ "--tilt": `${(taps % 2 ? 1 : -1) * (4 + taps * 2)}deg` } as CSSProperties}
              className={`${s.egg} ${phase === "shake" ? s.shake : taps ? s.wobble : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/design/hatch/egg.webp" alt="" draggable={false} />
              <Cracks count={Math.min(growing ? cracks : taps, 4)} />
            </button>
          ) : (
            <>
              <div className={s.glow} />
              <div className={`${s.piece} ${s.back}`} style={{ clipPath: BACK }} />
              <div className={`${s.piece} ${s.front}`} style={{ clipPath: FRONT }} />
              <div className={`${s.piece} ${s.lid}`} style={{ clipPath: LID }} />
              <button type="button" disabled={phase !== "cat"} onClick={pet} aria-label="고양이 쓰다듬기" className={s.cat}>
                <span key={pets} className={`block h-full ${pets ? s.pet : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/design/hatch/cat.webp" alt="산타 모자를 쓴 고양이" draggable={false} />
                </span>
              </button>
              {phase === "cat" && pets > 0 && (
                <div key={pets} aria-hidden>
                  <span className={`${s.heart} text-[24px]`} style={{ left: "90%", top: "0%" }}>♥</span>
                  <span className={`${s.heart} text-[16px]`} style={{ left: "106%", top: "18%" }}>♥</span>
                  <span className={`${s.heart} text-[20px]`} style={{ left: "-12%", top: "10%" }}>♥</span>
                  <span className={`${s.pop} absolute left-1/2 -top-11 z-10 -ml-4 text-[16px] font-bold text-navy`}>야옹</span>
                </div>
              )}
            </>
          )}
          {phase === "egg" && taps > 0 && (
            <span
              key={taps}
              aria-hidden
              className={`${s.pop} absolute top-0 z-10 flex h-9 items-center rounded-xl bg-white px-4 text-[16px] font-bold text-navy ${taps % 2 ? "-right-14" : "-left-14"}`}
            >
              {taps === 3 ? "쩍!" : "톡!"}
            </span>
          )}
        </div>

        {!growing && phase !== "cat" && (
          <div className={`mt-14 flex gap-4 ${whole ? "" : "invisible"}`} aria-hidden>
            {Array.from({ length: TAPS_TO_HATCH }, (_, i) => (
              <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 ${i < taps ? "border-ink bg-ink" : "border-navy"}`} />
            ))}
          </div>
        )}
        <p aria-live="polite" className="mt-8 min-h-6 text-[16px] text-sub">{hint}</p>

        {phase === "cat" && (
          <>
            <Link href={hatchHref} className="mt-7 flex h-[52px] w-full items-center justify-center rounded-xl bg-button text-[16px] font-bold text-white">
              우리 모임 유형 보기
            </Link>
            <button type="button" onClick={reset} className="mt-3 p-3 text-[16px] font-medium text-sub">다시 알로 되돌리기</button>
          </>
        )}
      </div>
    </Screen>
  );
}
