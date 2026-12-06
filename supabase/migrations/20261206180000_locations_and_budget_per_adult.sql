-- Locations: address, country and drive time/distance (entered by hand).
-- Each partner's own opinion of a vendor/location (like/dislike, rating 1-5, note).
-- Budget: items can be priced per adult, multiplied in the app by the adults on the guest list.
-- Existing rows keep working: new columns have defaults, existing budget items stay "fixed".

alter table public.vendors
  add column address text not null default '',
  add column country text not null default '',
  add column drive_minutes integer check (drive_minutes is null or drive_minutes >= 0),
  add column drive_km numeric(7, 1) check (drive_km is null or drive_km >= 0);

alter table public.budget_items
  add column pricing text not null default 'fixed' check (pricing in ('fixed', 'per_adult')),
  add column per_adult_amount numeric(12, 2) check (per_adult_amount is null or per_adult_amount >= 0);

create table public.vendor_opinions (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete cascade,
  vendor_id uuid not null references public.vendors (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  opinion text check (opinion in ('like', 'neutral', 'dislike')),
  rating smallint check (rating between 1 and 5),
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (vendor_id, user_id)
);

create index vendor_opinions_wedding_id_idx on public.vendor_opinions (wedding_id);

alter table public.vendor_opinions enable row level security;
revoke all on public.vendor_opinions from anon;

-- Both partners see each other's opinions.
create policy "members read opinions" on public.vendor_opinions
  for select to authenticated
  using (public.is_wedding_member(wedding_id));

-- Everyone can only write their own opinion, and only for a vendor of the same wedding.
create policy "members write own opinions" on public.vendor_opinions
  for all to authenticated
  using (user_id = (select auth.uid()) and public.is_wedding_member(wedding_id))
  with check (
    user_id = (select auth.uid())
    and public.is_wedding_member(wedding_id)
    and exists (
      select 1 from public.vendors v
      where v.id = vendor_opinions.vendor_id and v.wedding_id = vendor_opinions.wedding_id
    )
  );
