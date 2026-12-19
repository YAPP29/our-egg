import { describe, expect, it } from "./test-kit";
import { DEMO_ANSWERS, DEMO_ME } from "./demo";
import { judgeGroupType, judgeMemberType, pickType, scoreAnswers } from "./types";

describe("유형 판정", () => {
  it("답이 없으면 성장 드라이버형", () => {
    expect(pickType(scoreAnswers([]))).toBe("growth");
  });

  it("같은 답이면 언제나 같은 유형", () => {
    expect(judgeMemberType(DEMO_ME, DEMO_ANSWERS)).toBe(judgeMemberType(DEMO_ME, DEMO_ANSWERS));
  });

  it("시연 데이터: 나는 성장 드라이버형, 모임은 회복 전문가형", () => {
    expect(judgeMemberType(DEMO_ME, DEMO_ANSWERS)).toBe("growth");
    expect(judgeGroupType(DEMO_ANSWERS)).toBe("recovery");
  });
});
