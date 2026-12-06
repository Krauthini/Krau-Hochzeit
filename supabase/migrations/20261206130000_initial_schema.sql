-- Initial schema for the Wedding Planner.
-- Every wedding table is protected by Row Level Security (RLS): a user can only
-- see and change rows of weddings they are a member of. See AGENTS.md sections 5-7.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  wedding_date date,
  location_region text not null default '',
  budget_target numeric(12, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wedding_members (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null default '',
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  unique (wedding_id, user_id)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  title text not null check (length(btrim(title)) > 0),
  category text check (category in (
    'venue', 'ceremony', 'catering', 'music', 'photo', 'outfit',
    'decoration', 'invitations', 'travel', 'admin', 'other')),
  owner text not null default 'both' check (owner in ('partner_1', 'partner_2', 'both')),
  status text not null default 'open' check (status in (
    'open', 'next', 'in_progress', 'waiting', 'done')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  due_date date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  first_name text not null check (length(btrim(first_name)) > 0),
  last_name text not null default '',
  rsvp_status text not null default 'not_invited_yet' check (rsvp_status in (
    'not_invited_yet', 'invited', 'accepted', 'declined', 'pending')),
  plus_one boolean not null default false,
  children integer not null default 0 check (children >= 0),
  dietary_requirements text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  vendor_type text not null default 'other' check (vendor_type in (
    'venue', 'photographer', 'dj', 'band', 'florist', 'catering', 'cake',
    'hair_makeup', 'videographer', 'shuttle', 'hotel', 'planner', 'other')),
  status text not null default 'discovered' check (status in (
    'discovered', 'researching', 'contact', 'waiting', 'visit_planned',
    'offer_received', 'shortlisted', 'booked', 'rejected')),
  website text,
  estimated_cost numeric(12, 2) check (estimated_cost is null or estimated_cost >= 0),
  quoted_cost numeric(12, 2) check (quoted_cost is null or quoted_cost >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.budget_items (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  category text not null check (category in (
    'venue', 'ceremony', 'catering', 'music', 'photo', 'outfit',
    'decoration', 'invitations', 'travel', 'admin', 'other')),
  description text not null check (length(btrim(description)) > 0),
  budget_amount numeric(12, 2) not null default 0 check (budget_amount >= 0),
  committed_amount numeric(12, 2) not null default 0 check (committed_amount >= 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inbox_items (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  title text not null check (length(btrim(title)) > 0),
  type text not null default 'idea' check (type in (
    'idea', 'task', 'location', 'vendor', 'note', 'link')),
  url text,
  created_by uuid not null default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

-- Index the foreign keys that every query filters on.
create index wedding_members_user_id_idx on public.wedding_members (user_id);
create index tasks_wedding_id_idx on public.tasks (wedding_id);
create index guests_wedding_id_idx on public.guests (wedding_id);
create index vendors_wedding_id_idx on public.vendors (wedding_id);
create index budget_items_wedding_id_idx on public.budget_items (wedding_id);
create index inbox_items_wedding_id_idx on public.inbox_items (wedding_id);

-- updated_at is maintained by the database, not by the app.
create trigger weddings_set_updated_at before update on public.weddings
  for each row execute function public.set_updated_at();
create trigger tasks_set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();
create trigger guests_set_updated_at before update on public.guests
  for each row execute function public.set_updated_at();
create trigger vendors_set_updated_at before update on public.vendors
  for each row execute function public.set_updated_at();
create trigger budget_items_set_updated_at before update on public.budget_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

-- Used by the policies below. It reads wedding_members, so it must come after
-- that table exists. SECURITY DEFINER lets it read the table without the
-- policies on that table calling themselves in a loop.
create or replace function public.is_wedding_member(wid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.wedding_members wm
    where wm.wedding_id = wid
      and wm.user_id = (select auth.uid())
  );
$$;

-- Nobody who is not logged in may touch any table.
revoke all on all tables in schema public from anon;

alter table public.weddings enable row level security;
alter table public.wedding_members enable row level security;
alter table public.tasks enable row level security;
alter table public.guests enable row level security;
alter table public.vendors enable row level security;
alter table public.budget_items enable row level security;
alter table public.inbox_items enable row level security;

-- Weddings: members can read and change their wedding.
-- There is no insert or delete policy, so the app cannot create or remove weddings.
create policy "members read wedding" on public.weddings
  for select to authenticated
  using (public.is_wedding_member(id));

create policy "members update wedding" on public.weddings
  for update to authenticated
  using (public.is_wedding_member(id))
  with check (public.is_wedding_member(id));

-- Memberships: members see everyone in their wedding.
-- Only the display name can be changed, and only on your own row.
-- No insert or delete, so nobody can add themselves to a wedding from the app.
create policy "members read memberships" on public.wedding_members
  for select to authenticated
  using (public.is_wedding_member(wedding_id));

create policy "members update own display name" on public.wedding_members
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke update on public.wedding_members from authenticated;
grant update (display_name) on public.wedding_members to authenticated;

-- Wedding data: full access for members of that wedding, nothing for anyone else.
create policy "members manage tasks" on public.tasks
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));

create policy "members manage guests" on public.guests
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));

create policy "members manage vendors" on public.vendors
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));

create policy "members manage budget" on public.budget_items
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));

create policy "members manage inbox" on public.inbox_items
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));
