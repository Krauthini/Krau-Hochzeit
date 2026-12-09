alter table public.vendors
  add column needs_partner_review boolean not null default false;
