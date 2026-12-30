-- Papan peringkat Oni Kanji v4: sertakan data mentah penentu tier bingkai
-- (kepemilikan frame gacha, pilihan tier per sisi, EXP gacha) agar server
-- bisa menghitung tier bingkai yang benar-benar dipakai pengguna.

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
      coalesce(nullif(btrim(p.profile ->> 'rankSide'), ''), 'light') as frame_side,
      coalesce(nullif(btrim(p.profile ->> 'rankVariant'), ''), 'ring') as frame_variant,
      coalesce(p.profile -> 'ownedGachaFrames', '[]'::jsonb) as frame_owned,
      p.profile ->> 'rankTierChoiceLight' as frame_choice_light,
      p.profile ->> 'rankTierChoiceDark' as frame_choice_dark,
      p.profile ->> 'rankTierChoiceCute' as frame_choice_cute,
      p.profile ->> 'rankTierChoiceCyber' as frame_choice_cyber,
      p.profile ->> 'rankTierChoiceIce' as frame_choice_ice,
      p.profile ->> 'rankTierChoice' as frame_choice_global,
      coalesce(e.gacha_xp, 0)::bigint as gacha_xp,
      coalesce(lp.total_xp, 0)::bigint as learning_xp,
      coalesce(op.highest_level, 0) + 1 as oni_level,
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
    left join public.fude_learning_progress lp on lp.user_id = s.user_id
    left join public.fude_oni_progress op on op.user_id = s.user_id
    left join public.fude_economy e on e.user_id = s.user_id
    where s.sessions > 0
  )
  select
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'user_id', r.user_id,
            'rank', r.rank,
            'name', left(r.name, 24),
            'avatar', left(r.avatar, 4),
            'frame_side', left(r.frame_side, 16),
            'frame_variant', left(r.frame_variant, 16),
            'frame_owned', r.frame_owned,
            'frame_choice_light', r.frame_choice_light,
            'frame_choice_dark', r.frame_choice_dark,
            'frame_choice_cute', r.frame_choice_cute,
            'frame_choice_cyber', r.frame_choice_cyber,
            'frame_choice_ice', r.frame_choice_ice,
            'frame_choice_global', r.frame_choice_global,
            'gacha_xp', r.gacha_xp,
            'learning_xp', r.learning_xp,
            'oni_level', r.oni_level,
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
        'user_id', r.user_id,
        'rank', r.rank,
        'name', left(r.name, 24),
        'avatar', left(r.avatar, 4),
        'frame_side', left(r.frame_side, 16),
        'frame_variant', left(r.frame_variant, 16),
        'frame_owned', r.frame_owned,
        'frame_choice_light', r.frame_choice_light,
        'frame_choice_dark', r.frame_choice_dark,
        'frame_choice_cute', r.frame_choice_cute,
        'frame_choice_cyber', r.frame_choice_cyber,
        'frame_choice_ice', r.frame_choice_ice,
        'frame_choice_global', r.frame_choice_global,
        'gacha_xp', r.gacha_xp,
        'learning_xp', r.learning_xp,
        'oni_level', r.oni_level,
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
