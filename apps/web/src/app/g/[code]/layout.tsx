"use client";

// 모임 화면 전체의 문. 서버 액션은 egg_token 쿠키로 사람을 알아보는데, 이 쿠키는 1시간이면 사라진다.
// 화면이 먼저 뜨면 쿠키 없이 첫 요청이 나가므로, 세션을 확인하고(만료됐으면 갱신하고) 쿠키가 채워진 뒤에 그린다.
import { useUser } from "@/lib/hooks";
import { LoadStatus } from "@/components/status";

export default function GroupLayout({ children }: LayoutProps<"/g/[code]">) {
  const user = useUser();
  if (!user) return <LoadStatus failed={false} reload={() => {}} />;
  return children;
}
