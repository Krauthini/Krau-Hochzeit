-- Ideas and bug reports that both partners can add and resolve inside the app.
-- Depends on 20261206130000_initial_schema.sql (is_wedding_member, set_updated_at).

create table public.feedback_items (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  kind text not null check (kind in ('idea', 'bug')),
  title text not null check (length(btrim(title)) > 0),
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'done')),
  created_by uuid not null default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index feedback_items_wedding_id_idx on public.feedback_items (wedding_id);

create trigger feedback_items_set_updated_at before update on public.feedback_items
  for each row execute function public.set_updated_at();

alter table public.feedback_items enable row level security;

revoke all on public.feedback_items from anon;

create policy "members manage feedback" on public.feedback_items
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));
