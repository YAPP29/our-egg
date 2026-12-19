"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DemoButton } from "@/components/demo-button";
import { PrimaryButton, Screen } from "@/components/ui";
import { markOnboarded } from "@/lib/onboarding";
import { FriendsArt, InviteArt, LockedArt, Logo, TapEggArt, VoteArt } from "./illustrations";

type Slide = { key: string; title: string; body: string; art: ReactNode };

const SLIDES: Slide[] = [
  {
    key: "intro",
    title: "올해의 나를 돌아볼 시간",
    body: "우리 다 같이 올해의 순간들을 돌아볼까요?",
    art: null,
  },
  {
    key: "together",
    title: "올해, 친구들이랑 같이 돌아봐요",
    body: "하루 한 주제를 있었던 일, 반성할 점, 이어갈 점으로 짧게",
    art: <FriendsArt />,
  },
  {
    key: "locked",
    title: "내 답을 써야 친구 답이 열려요",
    body: "안 쓴 친구는 콕 찔러서 불러요",
    art: <LockedArt />,
  },
  {
    key: "vote",
    title: "하루의 끝엔 투표",
    body: "우리 중 올해 가장 다사다난했을 것 같은 사람은?",
    art: <VoteArt />,
  },
  {
    key: "hatch",
    title: "12월 24일, 같이 키운 알을 깨요",
    body: "8가지 유형 중 우리 모임과 나의 유형, 그리고 리캡까지",
    art: <TapEggArt />,
  },
];

// 초대 코드는 여기서 검증하지 않지만, 경로에 그대로 붙으므로 글자 종류만 제한한다.
const INVITE_CODE = /^[A-Za-z0-9_-]+$/;

function Intro({ title, body }: Pick<Slide, "title" | "body">) {
  return (
    <section className="flex w-full shrink-0 snap-center snap-always flex-col items-center justify-center text-center">
      <Logo />
      <p className="mt-2.5 text-[14px] font-bold text-sub">12월 24일, 어떤 친구가 태어날까요?</p>
      <img src="/design/onboarding-reindeer.webp" alt="" className="mt-3 h-[min(328px,38dvh)] w-auto" />
      <p className="mt-5 text-[16px] font-bold text-sub">{title}</p>
      <p className="mt-2 text-[16px] font-medium text-sub">{body}</p>
    </section>
  );
}

export function OnboardingFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const rawInvite = params.get("invite") ?? "";
  const invite = INVITE_CODE.test(rawInvite) ? rawInvite : null;
  // 닉네임이 길어도 제목이 화면을 넘지 않게 자른다.
  const from = (params.get("from") ?? "").trim().slice(0, 12);

  const slides: Slide[] = invite
    ? [
        {
          key: "invite",
          title: from ? `${from}님이 모임에 초대했어요` : "친구가 모임에 초대했어요",
          body: "모임에 들어가서 같이 회고해요",
          art: <InviteArt />,
        },
        ...SLIDES,
      ]
    : SLIDES;

  const last = index === slides.length - 1;
  const onInvite = invite !== null && index === 0;

  function finish() {
    markOnboarded();
    // 초대로 들어온 사람은 어느 장에서 끝내든 로그인 뒤 모임 합류 화면으로 이어지게 한다.
    router.push(invite ? `/login?next=${encodeURIComponent(`/join/${invite}`)}` : "/login");
  }

  function goTo(i: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <Screen>
      <header className="flex h-8 items-center justify-between">
        <div className="flex gap-1.5" role="img" aria-label={`${slides.length}장 중 ${index + 1}번째`}>
          {slides.map((s, i) => (
            <span key={s.key} className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-button" : "w-2 bg-white"}`} />
          ))}
        </div>
        <button type="button" onClick={finish} className="-mr-2 px-2 py-1 text-[13px] font-bold text-navy">
          건너뛰기
        </button>
      </header>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== index) setIndex(i);
        }}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s) => s.key === "intro" ? <Intro key={s.key} title={s.title} body={s.body} /> : (
          <section key={s.key} className="flex w-full shrink-0 snap-center snap-always flex-col items-center justify-center gap-8 px-1 text-center">
            <div className="flex h-60 items-center justify-center">{s.art}</div>
            <div className="flex flex-col gap-3">
              <h1 className="break-keep text-[24px] font-bold leading-snug [overflow-wrap:anywhere]">{s.title}</h1>
              <p className="break-keep text-[16px] leading-relaxed text-sub">{s.body}</p>
            </div>
          </section>
        ))}
      </div>

      <PrimaryButton type="button" onClick={onInvite || last ? finish : () => goTo(index + 1)}>
        {onInvite ? "같이 하기" : last ? "시작하기" : "다음"}
      </PrimaryButton>
      {/* 친구 없이도 알 깨기까지 가 볼 수 있게, 마지막 장에서 체험 모임으로 들어갈 수 있다 */}
      {last && !invite && <DemoButton />}
    </Screen>
  );
}
