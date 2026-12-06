-- Guests belong to one partner's side or to both. owner_id NULL means "beide".
-- Existing guests become "beide", since nothing was recorded before.

alter table public.guests
  add column owner_id uuid references auth.users (id) on delete set null;
