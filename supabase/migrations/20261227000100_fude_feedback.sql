-- Kotak masuk masukan pengguna. Hanya diakses lewat route server dengan service_role.
begin;

create table if not exists public.fude_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  page_path text,
  message text not null check (char_length(message) between 1 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists fude_feedback_created_at_idx
  on public.fude_feedback (created_at desc);

alter table public.fude_feedback enable row level security;

revoke all privileges on table public.fude_feedback from public, anon, authenticated;
grant select, insert, update, delete on table public.fude_feedback to service_role;

commit;
