// 공용 테이블 모양. ②③ 화면의 가짜 데이터도 이 모양을 따른다.
export type Group = {
  id: string;
  code: string;
  name: string;
  host_id: string;
  started_at: string | null;
  egg_kind: number | null;
  day_offset: number;
};

export type Member = { group_id: string; user_id: string; nickname: string; joined_at: string };

export type AnswerItem = {
  id: string;
  step: 1 | 2 | 3;
  body: string;
  photo_path: string | null;
  pats: number;
  patted: boolean;
};

// friend_answers()가 돌려주는 한 줄. answers가 null이면 가려진 상태다.
export type FriendRow = {
  member_id: string;
  nickname: string;
  is_me: boolean;
  done: boolean;
  has_photo: boolean;
  unlocked: boolean;
  answers: AnswerItem[] | null;
};
