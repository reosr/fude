-- Rating dan akurasi duel Oni Kanji per akun. Semua angka dihitung di server
-- lewat RPC supaya klien hanya mengirim ringkasan sesi (kesulitan, benar, salah).
-- Target akurasi & K harus sama dengan lib/oni-rating.ts.

begin;

create table if not exists public.fude_oni_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  rating integer not null default 1000 check (rating >= 0 and rating <= 10000),
  peak_rating integer not null default 1000 check (peak_rating >= 0 and peak_rating <= 10000),
  answered integer not null default 0 check (answered >= 0),
  correct integer not null default 0 check (correct >= 0 and correct <= answered),
  sessions integer not null default 0 check (sessions >= 0),
  easy_answered integer not null default 0 check (easy_answered >= 0),
  easy_correct integer not null default 0 check (easy_correct >= 0 and easy_correct <= easy_answered),
  medium_answered integer not null default 0 check (medium_answered >= 0),
  medium_correct integer not null default 0 check (medium_correct >= 0 and medium_correct <= medium_answered),
  hard_answered integer not null default 0 check (hard_answered >= 0),
  hard_correct integer not null default 0 check (hard_correct >= 0 and hard_correct <= hard_answered),
  updated_at timestamptz not null default now()
);

alter table public.fude_oni_stats enable row level security;

revoke all privileges on table public.fude_oni_stats from public, anon, authenticated;
grant select, insert, update, delete on table public.fude_oni_stats to service_role;

create or replace function public.fude_oni_stats_record(
  p_user_id uuid,
  p_difficulty text,
  p_correct integer,
  p_wrong integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_target numeric;
  v_k integer;
  v_delta integer;
  v_old_rating integer;
  v_new_rating integer;
  v_answered integer;
  v_row public.fude_oni_stats%rowtype;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_difficulty is null or p_difficulty not in ('easy', 'medium', 'hard') then
    raise exception 'INVALID_ONI_DIFFICULTY';
  end if;

  if p_correct is null or p_wrong is null
     or p_correct < 0 or p_wrong < 0
     or p_correct > 100 or p_wrong > 50
     or (p_correct + p_wrong) < 1 or (p_correct + p_wrong) > 120 then
    raise exception 'INVALID_ONI_RESULT';
  end if;

  if p_difficulty = 'easy' then
    v_target := 0.85;
    v_k := 16;
  elsif p_difficulty = 'medium' then
    v_target := 0.70;
    v_k := 24;
  else
    v_target := 0.55;
    v_k := 32;
  end if;

  insert into public.fude_oni_stats (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select s.*
    into v_row
    from public.fude_oni_stats s
    where s.user_id = p_user_id
    for update;

  v_old_rating := v_row.rating;
  v_answered := p_correct + p_wrong;
  v_delta := pg_catalog.round(
    v_k * (p_correct * (1 - v_target) - p_wrong * v_target)
  )::integer;
  v_new_rating := greatest(
    0,
    least(10000, v_old_rating + v_delta)
  );
  v_delta := v_new_rating - v_old_rating;

  update public.fude_oni_stats s
  set
    rating = v_new_rating,
    peak_rating = greatest(s.peak_rating, v_new_rating),
    answered = s.answered + v_answered,
    correct = s.correct + p_correct,
    sessions = s.sessions + 1,
    easy_answered = s.easy_answered + case when p_difficulty = 'easy' then v_answered else 0 end,
    easy_correct = s.easy_correct + case when p_difficulty = 'easy' then p_correct else 0 end,
    medium_answered = s.medium_answered + case when p_difficulty = 'medium' then v_answered else 0 end,
    medium_correct = s.medium_correct + case when p_difficulty = 'medium' then p_correct else 0 end,
    hard_answered = s.hard_answered + case when p_difficulty = 'hard' then v_answered else 0 end,
    hard_correct = s.hard_correct + case when p_difficulty = 'hard' then p_correct else 0 end,
    updated_at = pg_catalog.now()
  where s.user_id = p_user_id
  returning s.* into v_row;

  return pg_catalog.jsonb_build_object(
    'rating', v_row.rating,
    'peak_rating', v_row.peak_rating,
    'answered', v_row.answered,
    'correct', v_row.correct,
    'sessions', v_row.sessions,
    'easy_answered', v_row.easy_answered,
    'easy_correct', v_row.easy_correct,
    'medium_answered', v_row.medium_answered,
    'medium_correct', v_row.medium_correct,
    'hard_answered', v_row.hard_answered,
    'hard_correct', v_row.hard_correct,
    'updated_at', v_row.updated_at,
    'delta', v_delta
  );
end;
$function$;

revoke all on function public.fude_oni_stats_record(uuid, text, integer, integer) from public, anon, authenticated;
grant execute on function public.fude_oni_stats_record(uuid, text, integer, integer) to service_role;

commit;
