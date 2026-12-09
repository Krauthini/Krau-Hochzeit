alter table public.guests
  add column tags text[] not null default array[]::text[];
