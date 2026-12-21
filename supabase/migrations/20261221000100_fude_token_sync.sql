-- Add token economy columns to fude_learning_progress for cloud sync.
alter table public.fude_learning_progress
  add column if not exists token_balance bigint not null default 0
    check (token_balance >= 0),
  add column if not exists token_rewards jsonb not null default '[]'::jsonb
    check (pg_catalog.jsonb_typeof(token_rewards) = 'array'),
  add column if not exists token_spends jsonb not null default '[]'::jsonb
    check (pg_catalog.jsonb_typeof(token_spends) = 'array');

-- Allow authenticated users to read/write their own token columns (already covered by table policies).
-- No new policies needed.