-- Papan peringkat Oni Kanji: urut rating tertinggi, lalu jumlah soal yang
-- dijawab. Nama & avatar diambil dari profil akun; user_id tidak pernah
-- dikembalikan ke klien. Hanya service_role yang boleh memanggil RPC ini.

begin;

create or replace function public.fude_oni_leaderboard(
  p_user_id uuid,
  p_limit integer default 50
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_limit integer := 50;
  v_entries jsonb;
  v_me jsonb;
  v_total integer;
begin
  if p_limit is not null then
    v_limit := greatest(1, least(100, p_limit));
  end if;

  with ranked as (
    select
      s.user_id,
      s.rating,
      s.answered,
      s.correct,
      coalesce(nullif(btrim(p.profile ->> 'name'), ''), 'Pelajar') as name,
      coalesce(nullif(btrim(p.profile ->> 'avatar'), ''), '筆') as avatar,
      row_number() over (
        order by
          s.rating desc,
          s.answered desc,
          s.correct desc,
          s.updated_at asc,
          s.user_id asc
      ) as rank
    from public.fude_oni_stats s
    left join public.fude_profiles p on p.user_id = s.user_id
    where s.sessions > 0
  )
  select
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'rank', r.rank,
            'name', left(r.name, 24),
            'avatar', left(r.avatar, 4),
            'rating', r.rating,
            'answered', r.answered,
            'correct', r.correct
          )
          order by r.rank
        )
        from ranked r
        where r.rank <= v_limit
      ),
      '[]'::jsonb
    ),
    (
      select jsonb_build_object(
        'rank', r.rank,
        'name', left(r.name, 24),
        'avatar', left(r.avatar, 4),
        'rating', r.rating,
        'answered', r.answered,
        'correct', r.correct
      )
      from ranked r
      where r.user_id = p_user_id
    ),
    (select count(*)::integer from ranked)
  into v_entries, v_me, v_total;

  return jsonb_build_object(
    'entries', v_entries,
    'me', v_me,
    'total', v_total
  );
end;
$function$;

revoke all on function public.fude_oni_leaderboard(uuid, integer) from public, anon, authenticated;
grant execute on function public.fude_oni_leaderboard(uuid, integer) to service_role;

commit;
