"use client";

// 17 리캡 공유: 내 리캡을 공유하고 친구 리캡을 볼까요?
import { buildMemberRecap, type RecapShare } from "@/lib/hatch";
import type { HatchData } from "@/lib/hatch-api";
import { RecapGate } from "../_components/gate";
import { ShareRecap, type FriendCard, type MyPreview } from "./_components/share-recap";

export default function ShareRecapPage() {
  return <RecapGate>{(data, code) => <SharePage data={data} code={code} />}</RecapGate>;
}

function SharePage({ data, code }: { data: HatchData; code: string }) {
  const { group, answers, topics, meId } = data;
  const others = group.members.filter((m) => m.id !== meId);

  // 시연용: 친구들은 이미 공유해 둔 상태다. 세 번째 친구는 유형 장만 공유해서 키워드가 가려진다.
  const demoFriendShares: RecapShare[] = others
    .slice(0, 3)
    .map((m, i) => ({ memberId: m.id, scope: i < 2 ? "all" : "type" }));

  const mine = buildMemberRecap(meId, answers, topics.length);
  const me: MyPreview = {
    memberId: meId,
    answerCount: mine.answerCount,
    typeId: mine.typeId,
    topWord: mine.topWords[0]?.word ?? null,
    photoCount: mine.photos.filter((p) => p.photoUrl).length,
    pats: mine.mostPatted?.pats ?? 0,
  };
  const friends: FriendCard[] = others.map((m) => {
    const r = buildMemberRecap(m.id, answers, topics.length);
    return {
      memberId: m.id,
      nickname: m.nickname,
      typeId: r.typeId,
      answered: r.answerCount > 0,
      topWord: r.topWords[0]?.word ?? null,
    };
  });

  return <ShareRecap code={code} me={me} friends={friends} friendShares={demoFriendShares} />;
}
