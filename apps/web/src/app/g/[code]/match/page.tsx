import type { Metadata } from "next";
import { MatchScreen } from "./_components/match-screen";

export const metadata: Metadata = { title: "같은 유형 찾기 · 콕콕" };

// 18 같은 유형 찾기 · 댓글
export default function MatchPage() {
  return <MatchScreen />;
}
