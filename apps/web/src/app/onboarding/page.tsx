// 00 온보딩: 로그인 앞에서 서비스가 무엇인지 5장으로 알려 준다.
import { Suspense } from "react";
import { OnboardingFlow } from "./_components/onboarding-flow";

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingFlow />
    </Suspense>
  );
}
