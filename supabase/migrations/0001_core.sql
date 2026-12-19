-- ① 공용 테이블: 회원, 모임, 모임원, 회고 답, 토닥
-- Supabase SQL 편집기에서 통째로 실행한다. 로그인은 Supabase Auth를 쓴다.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  created_at timestamptz not null default now()
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,            -- 초대 링크에 쓰는 짧은 코드
  name text not null,
  host_id uuid not null references auth.users (id),
  started_at timestamptz,               -- 방장이 '회고 시작'을 누른 시각. null이면 시작 전
  egg_kind int,                         -- 시작할 때 1~3 중 랜덤 배정
  day_offset int not null default 0,    -- 시연용 날짜 넘기기(② 담당)가 올리는 값
  created_at timestamptz not null default now()
);

create table public.members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  nickname text not null,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  day int not null,
  step int not null check (step between 1 and 3),  -- 1 있었던 일, 2 반성할 점, 3 이어갈 점
  body text not null,
  photo_path text,
  created_at timestamptz not null default now(),
  unique (group_id, user_id, day, step)
);

create table public.pats (
  answer_id uuid not null references public.answers (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (answer_id, user_id)
);

-- 내가 그 모임의 모임원인지
create or replace function public.is_member(p_group uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from members where group_id = p_group and user_id = auth.uid());
$$;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.answers enable row level security;
alter table public.pats enable row level security;

create policy profiles_read on public.profiles for select to authenticated using (true);
create policy profiles_insert on public.profiles for insert to authenticated with check (id = auth.uid());

-- 초대 코드로 찾을 수 있어야 해서 로그인한 사람은 모임을 읽을 수 있다
create policy groups_read on public.groups for select to authenticated using (true);
create policy groups_insert on public.groups for insert to authenticated with check (host_id = auth.uid());

create policy members_read on public.members for select to authenticated using (public.is_member(group_id));
create policy members_insert on public.members for insert to authenticated with check (user_id = auth.uid());

-- 답은 내 것만 직접 읽고 쓴다. 친구 답은 friend_answers()로만 읽는다.
create policy answers_read_own on public.answers for select to authenticated using (user_id = auth.uid());
create policy answers_insert_own on public.answers for insert to authenticated
  with check (user_id = auth.uid() and public.is_member(group_id));
create policy answers_update_own on public.answers for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 규칙 3·4: 방장이 시작하는 순간 DAY 1, 알은 1~3 중 랜덤
create or replace function public.start_retro(p_group uuid)
returns public.groups language plpgsql security definer set search_path = public as $$
declare g public.groups;
begin
  update groups set started_at = now(), egg_kind = 1 + floor(random() * 3)::int
   where id = p_group and host_id = auth.uid() and started_at is null
   returning * into g;
  if g.id is null then raise exception '방장만, 한 번만 시작할 수 있어요'; end if;
  return g;
end $$;

-- 규칙 1: 오늘 내 답(3단계)이 없으면 친구 답의 글과 사진은 내려주지 않는다.
-- 이름, 답했는지, 사진이 있는지는 항상 내려준다.
create or replace function public.friend_answers(p_group uuid, p_day int)
returns table (member_id uuid, nickname text, is_me boolean, done boolean,
               has_photo boolean, unlocked boolean, answers jsonb)
language plpgsql security definer stable set search_path = public as $$
declare v_unlocked boolean;
begin
  if not is_member(p_group) then raise exception '모임원이 아니에요'; end if;
  select count(*) >= 3 into v_unlocked
    from answers a where a.group_id = p_group and a.user_id = auth.uid() and a.day = p_day;
  return query
  select m.user_id, m.nickname, m.user_id = auth.uid(),
    (select count(*) >= 3 from answers a
      where a.group_id = p_group and a.user_id = m.user_id and a.day = p_day),
    exists (select 1 from answers a
      where a.group_id = p_group and a.user_id = m.user_id and a.day = p_day and a.photo_path is not null),
    v_unlocked,
    case when v_unlocked or m.user_id = auth.uid() then
      (select coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'step', a.step, 'body', a.body, 'photo_path', a.photo_path,
          'pats', (select count(*) from pats p where p.answer_id = a.id),
          'patted', exists (select 1 from pats p where p.answer_id = a.id and p.user_id = auth.uid())
        ) order by a.step), '[]'::jsonb)
       from answers a where a.group_id = p_group and a.user_id = m.user_id and a.day = p_day)
    else null end
  from members m where m.group_id = p_group order by m.joined_at;
end $$;

-- 토닥: 같은 모임원이고 그날 내 답을 쓴 사람만. 다시 누르면 취소.
create or replace function public.toggle_pat(p_answer uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare a public.answers; v_mine int;
begin
  select * into a from answers where id = p_answer;
  if a.id is null or not is_member(a.group_id) then raise exception '모임원이 아니에요'; end if;
  select count(*) into v_mine from answers x
    where x.group_id = a.group_id and x.user_id = auth.uid() and x.day = a.day;
  if v_mine < 3 then raise exception '내 답을 먼저 써야 해요'; end if;
  if exists (select 1 from pats where answer_id = p_answer and user_id = auth.uid()) then
    delete from pats where answer_id = p_answer and user_id = auth.uid();
    return false;
  end if;
  insert into pats (answer_id, user_id) values (p_answer, auth.uid());
  return true;
end $$;
