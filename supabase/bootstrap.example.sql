-- One-time setup: creates your wedding and links both partners to it.
--
-- Run this ONCE in the Supabase dashboard: SQL Editor, after both people have
-- been invited under Authentication → Users.
--
-- Replace the three placeholders below. Do not commit a copy with real emails.

do $$
declare
  new_wedding_id uuid := gen_random_uuid();
begin
  insert into public.weddings (id, name)
  values (new_wedding_id, 'Unsere Hochzeit');

  insert into public.wedding_members (wedding_id, user_id, display_name, role)
  values
    (new_wedding_id,
     (select id from auth.users where email = 'partner1@example.com'),
     'Partner 1', 'owner'),
    (new_wedding_id,
     (select id from auth.users where email = 'partner2@example.com'),
     'Partner 2', 'member');
end $$;
