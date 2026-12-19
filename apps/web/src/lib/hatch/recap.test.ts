import { describe, expect, it } from "./test-kit";
import { DEMO_ANSWERS, DEMO_GROUP, DEMO_ME, DEMO_VOTES } from "./demo";
import { FALLBACK_INSIGHTS, isTypeId } from "./insight";
import type { DayAnswer } from "./model";
import {
  busiestMember,
  buildGroupRecap,
  buildMemberRecap,
  canViewFriendRecap,
  carryOns,
  extractWords,
  friendShowsKeywords,
  mostPatted,
  photoGrid,
  sharedWords,
  summarizeForInsight,
  tallyVotes,
  topWords,
  upsertShare,
} from "./recap";
import { TYPES } from "./types";

const ans = (memberId: string, day: number, happened: string, pats = 0, photoUrl?: string): DayAnswer => ({
  memberId,
  day,
  happened,
  reflect: "",
  carryOn: "",
  pats,
  photoUrl,
});

describe("낱말 뽑기", () => {
  it("조사를 떼고 같은 말로 센다", () => {
    expect(extractWords("공부를 했고 공부가 좋다")).toEqual(["공부", "공부"]);
  });

  it("활용형과 흔한 부사는 뺀다", () => {
    expect(extractWords("너무 힘든 날이었어요")).toEqual([]);
  });

  it("조사가 붙은 한 글자 낱말은 살린다", () => {
    expect(extractWords("집을 꾸미기")).toEqual(["집"]);
  });
});

describe("가장 많이 나온 말", () => {
  it("답이 없으면 빈 목록", () => {
    expect(topWords([])).toEqual([]);
  });

  it("시연 데이터: 내 답에선 '이직'이 가장 많다", () => {
    const words = topWords(DEMO_ANSWERS.filter((a) => a.memberId === DEMO_ME));
    expect(words[0]).toEqual({ word: "이직", count: 3 });
  });

  it("공통 고민은 여러 사람이 쓴 말을 앞세운다", () => {
    const answers = [ans("a", 1, "이직 이직 이직"), ans("b", 1, "친구"), ans("c", 1, "친구")];
    expect(sharedWords(answers)[0].word).toBe("친구");
    expect(topWords(answers)[0].word).toBe("이직");
  });

  it("시연 데이터: 모임 공통 고민은 '친구'", () => {
    expect(sharedWords(DEMO_ANSWERS)[0].word).toBe("친구");
  });
});

describe("사진 그리드", () => {
  it("5칸을 만들고 사진이 없는 날은 null", () => {
    const grid = photoGrid(DEMO_ME, DEMO_ANSWERS);
    expect(grid).toHaveLength(5);
    expect(grid[0]).toEqual({ day: 1, photoUrl: "/demo/photo-1.svg" });
    expect(grid[4]).toEqual({ day: 5, photoUrl: null });
  });
});

describe("최고 토닥", () => {
  it("토닥이 없으면 null", () => {
    expect(mostPatted([ans("a", 1, "x")])).toBeNull();
  });

  it("동점이면 앞선 DAY", () => {
    const best = mostPatted([ans("a", 3, "늦은 날", 5), ans("a", 1, "이른 날", 5)]);
    expect(best?.day).toBe(1);
  });

  it("시연 데이터: 모임 최고 토닥은 지우의 DAY 2", () => {
    const best = mostPatted(DEMO_ANSWERS);
    expect(best?.memberId).toBe("m-jiwoo");
    expect(best?.day).toBe(2);
    expect(best?.pats).toBe(9);
  });
});

describe("이어갈 점", () => {
  it("DAY 순서로 모으고 빈 칸은 뺀다", () => {
    const list = carryOns("a", [
      { ...ans("a", 2, "x"), carryOn: "둘째" },
      { ...ans("a", 1, "x"), carryOn: "첫째" },
      { ...ans("a", 3, "x"), carryOn: "  " },
    ]);
    expect(list).toEqual([
      { day: 1, text: "첫째" },
      { day: 2, text: "둘째" },
    ]);
  });
});

describe("다사다난왕", () => {
  it("표를 센다", () => {
    expect(tallyVotes(DEMO_VOTES).get("m-jiwoo")).toBe(5);
  });

  it("시연 데이터: 김지우가 5표로 다사다난왕", () => {
    const king = busiestMember(DEMO_GROUP, DEMO_VOTES);
    expect(king?.member.nickname).toBe("김지우");
    expect(king?.votes).toBe(5);
  });

  it("투표가 없으면 null", () => {
    expect(busiestMember(DEMO_GROUP, [])).toBeNull();
  });

  it("동점이면 모임원 순서가 앞선 사람", () => {
    const king = busiestMember(DEMO_GROUP, [
      { day: 1, voterId: "x", targetId: "m-seojun" },
      { day: 1, voterId: "y", targetId: "m-jiwoo" },
    ]);
    expect(king?.member.id).toBe("m-jiwoo");
  });
});

describe("리캡 묶음", () => {
  it("개인 리캡: 유형은 judgeMemberType과 같다", () => {
    const r = buildMemberRecap(DEMO_ME, DEMO_ANSWERS);
    expect(r.answerCount).toBe(5);
    expect(r.typeId).toBe("growth");
    expect(r.mostPatted?.day).toBe(2);
    expect(r.carryOns).toHaveLength(5);
  });

  it("답이 없는 사람도 리캡이 깨지지 않는다", () => {
    const r = buildMemberRecap("nobody", DEMO_ANSWERS);
    expect(r.answerCount).toBe(0);
    expect(r.topWords).toEqual([]);
    expect(r.mostPatted).toBeNull();
    expect(summarizeForInsight(r)).toBe("");
  });

  it("그룹 리캡: 다사다난왕 사진과 모임원 유형", () => {
    const g = buildGroupRecap(DEMO_GROUP, DEMO_ANSWERS, DEMO_VOTES);
    expect(g.typeId).toBe("recovery");
    expect(g.busiestPhotos).toEqual(["/demo/photo-5.svg", "/demo/photo-6.svg"]);
    expect(g.memberTypes.map((t) => t.member.id)).toEqual(DEMO_GROUP.members.map((m) => m.id));
  });
});

describe("리캡 공유 잠금", () => {
  it("내가 공유하지 않으면 친구 리캡이 잠겨 있다", () => {
    const shares = [{ memberId: "m-jiwoo", scope: "all" as const }];
    expect(canViewFriendRecap(shares, DEMO_ME, "m-jiwoo")).toBe(false);
  });

  it("나와 친구 모두 공유하면 열린다", () => {
    const shares = upsertShare([{ memberId: "m-jiwoo", scope: "all" }], { memberId: DEMO_ME, scope: "type" });
    expect(canViewFriendRecap(shares, DEMO_ME, "m-jiwoo")).toBe(true);
  });

  it("친구가 공유하지 않았으면 내가 공유해도 잠겨 있다", () => {
    expect(canViewFriendRecap([{ memberId: DEMO_ME, scope: "all" }], DEMO_ME, "m-jiwoo")).toBe(false);
  });

  it("내 리캡은 언제나 볼 수 있다", () => {
    expect(canViewFriendRecap([], DEMO_ME, DEMO_ME)).toBe(true);
  });

  it("유형 장만 공유한 친구는 키워드를 보여 주지 않는다", () => {
    const shares = [
      { memberId: "m-jiwoo", scope: "type" as const },
      { memberId: "m-haneul", scope: "all" as const },
    ];
    expect(friendShowsKeywords(shares, "m-jiwoo")).toBe(false);
    expect(friendShowsKeywords(shares, "m-haneul")).toBe(true);
  });

  it("다시 공유하면 범위만 바뀐다", () => {
    const shares = upsertShare([{ memberId: DEMO_ME, scope: "all" }], { memberId: DEMO_ME, scope: "type" });
    expect(shares).toEqual([{ memberId: DEMO_ME, scope: "type" }]);
  });
});

describe("인사이트 대비 문장", () => {
  it("8가지 유형 모두 문장이 있다", () => {
    for (const t of TYPES) expect(FALLBACK_INSIGHTS[t.id].length).toBeGreaterThan(20);
  });

  it("유형 id를 가려낸다", () => {
    expect(isTypeId("growth")).toBe(true);
    expect(isTypeId("nope")).toBe(false);
    expect(isTypeId(3)).toBe(false);
  });
});
