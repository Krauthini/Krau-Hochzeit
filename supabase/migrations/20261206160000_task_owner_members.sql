-- Tasks are assigned to real wedding members instead of the fixed "partner_1" / "partner_2".
-- owner_id NULL means "Beide" (both partners).
--
-- Existing values are carried over: partner_1 -> the wedding owner, partner_2 -> the other member.

alter table public.tasks
  add column owner_id uuid references auth.users (id) on delete set null;

update public.tasks t
set owner_id = (
  select wm.user_id from public.wedding_members wm
  where wm.wedding_id = t.wedding_id and wm.role = 'owner'
  order by wm.created_at limit 1
)
where t.owner = 'partner_1';

update public.tasks t
set owner_id = (
  select wm.user_id from public.wedding_members wm
  where wm.wedding_id = t.wedding_id and wm.role = 'member'
  order by wm.created_at limit 1
)
where t.owner = 'partner_2';

-- Dropping the column also drops its check constraint.
alter table public.tasks drop column owner;

-- The members of a wedding, with names for the UI. Only members of that wedding get rows.
-- The email is included so a partner can still be identified before a name is set.
create or replace function public.list_wedding_members(wid uuid)
returns table (user_id uuid, display_name text, role text, email text)
language sql
stable
security definer
set search_path = ''
as $$
  select wm.user_id, wm.display_name, wm.role, u.email::text
  from public.wedding_members wm
  join auth.users u on u.id = wm.user_id
  where wm.wedding_id = wid
    and public.is_wedding_member(wid)
  order by wm.created_at;
$$;

revoke execute on function public.list_wedding_members(uuid) from public, anon;
grant execute on function public.list_wedding_members(uuid) to authenticated;
