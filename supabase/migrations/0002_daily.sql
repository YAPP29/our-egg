-- ② 투표, 콕, 푸시 구독. 서버(service role)만 읽고 쓴다. RLS를 켜고 정책은 두지 않는다.

create table public.votes (
  group_id uuid not null references public.groups (id) on delete cascade,
  day int not null,
  voter_id uuid not null references auth.users (id) on delete cascade,
  target_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (group_id, day, voter_id)
);

create table public.pokes (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.groups (id) on delete cascade,
  day int not null,
  from_id uuid not null references auth.users (id) on delete cascade,
  to_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.pokes (group_id, day);

create table public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.votes enable row level security;
alter table public.pokes enable row level security;
alter table public.push_subscriptions enable row level security;
