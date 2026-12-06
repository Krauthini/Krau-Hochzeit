-- Platform admins and in-app wedding setup.
--
-- * Admins can see and edit every wedding. They are created in the SQL Editor only
--   (see supabase/make_admin.example.sql); the app cannot create admins.
-- * Any account can create its own wedding and add a partner, using the two
--   functions below instead of insert policies on the tables.
-- Existing data is not changed.

create table public.platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.platform_admins enable row level security;
revoke all on public.platform_admins from anon, authenticated;
grant select on public.platform_admins to authenticated;

-- An account can only see its own row, which is how the app learns "am I an admin".
create policy "admins read own row" on public.platform_admins
  for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.platform_admins pa
    where pa.user_id = (select auth.uid())
  );
$$;

-- Admins count as members of every wedding, so all existing policies cover them.
create or replace function public.is_wedding_member(wid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_platform_admin()
    or exists (
      select 1
      from public.wedding_members wm
      where wm.wedding_id = wid
        and wm.user_id = (select auth.uid())
    );
$$;

-- Creates a wedding and makes the caller its owner.
-- A regular account may have one wedding; admins may create as many as they like.
create or replace function public.create_wedding(wedding_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  new_id uuid;
begin
  if uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if length(btrim(wedding_name)) = 0 then
    raise exception 'name_required' using errcode = '22023';
  end if;
  if not public.is_platform_admin()
     and exists (select 1 from public.wedding_members wm where wm.user_id = uid) then
    raise exception 'already_member' using errcode = '42501';
  end if;

  insert into public.weddings (name) values (btrim(wedding_name)) returning id into new_id;
  insert into public.wedding_members (wedding_id, user_id, role)
  values (new_id, uid, 'owner');
  return new_id;
end;
$$;

-- Adds an existing account (looked up by email) to a wedding.
-- Allowed for the wedding's owner and for admins. Accounts are created in the
-- Supabase dashboard, so an unknown email is reported as 'user_not_found'.
create or replace function public.add_wedding_member(wid uuid, member_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  target uuid;
begin
  if uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if not (
    public.is_platform_admin()
    or exists (
      select 1 from public.wedding_members wm
      where wm.wedding_id = wid and wm.user_id = uid and wm.role = 'owner'
    )
  ) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  select u.id into target from auth.users u
  where lower(u.email) = lower(btrim(member_email));
  if target is null then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;

  insert into public.wedding_members (wedding_id, user_id, role)
  values (wid, target, 'member')
  on conflict (wedding_id, user_id) do nothing;
end;
$$;

-- Only logged-in accounts may call the setup functions.
revoke execute on function public.create_wedding(text) from public, anon;
revoke execute on function public.add_wedding_member(uuid, text) from public, anon;
grant execute on function public.create_wedding(text) to authenticated;
grant execute on function public.add_wedding_member(uuid, text) to authenticated;
