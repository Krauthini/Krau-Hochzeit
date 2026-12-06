-- Makes an existing account a platform admin (sees and edits all weddings).
--
-- Run in the Supabase dashboard: SQL Editor. The account must already exist under
-- Authentication → Users. Replace the placeholder email. Do not commit real emails.

insert into public.platform_admins (user_id)
select id from auth.users where email = 'admin@example.com'
on conflict do nothing;
