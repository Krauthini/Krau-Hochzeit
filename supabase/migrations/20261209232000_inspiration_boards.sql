-- Reserve an item before uploading its JPEG. Delete the object through the
-- Storage API before deleting its item; never delete storage metadata directly.
create table public.inspiration_boards (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings (id) on delete restrict,
  name text not null check (length(btrim(name)) > 0 and length(name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, wedding_id)
);

create table public.inspiration_items (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null,
  board_id uuid not null,
  storage_path text not null unique,
  note text not null default '' check (length(note) <= 5000),
  source_url text check (source_url is null or length(source_url) <= 2048),
  created_at timestamptz not null default now(),
  foreign key (board_id, wedding_id)
    references public.inspiration_boards (id, wedding_id) on delete restrict,
  check (storage_path = wedding_id::text || '/' || board_id::text || '/' || id::text || '.jpg')
);

create index inspiration_boards_wedding_id_idx on public.inspiration_boards (wedding_id);
create index inspiration_items_board_wedding_idx on public.inspiration_items (board_id, wedding_id);

create trigger inspiration_boards_set_updated_at
  before update on public.inspiration_boards
  for each row execute function public.set_updated_at();

alter table public.inspiration_boards enable row level security;
alter table public.inspiration_items enable row level security;
revoke all on public.inspiration_boards, public.inspiration_items from anon;
grant select, insert, delete on public.inspiration_boards, public.inspiration_items to authenticated;
revoke update on public.inspiration_boards, public.inspiration_items from authenticated;
grant update (name) on public.inspiration_boards to authenticated;
grant update (note, source_url) on public.inspiration_items to authenticated;

create policy "members manage inspiration boards" on public.inspiration_boards
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));

create policy "members manage inspiration items" on public.inspiration_items
  for all to authenticated
  using (public.is_wedding_member(wedding_id))
  with check (public.is_wedding_member(wedding_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inspiration', 'inspiration', false, 5242880, array['image/jpeg']);

-- Create a new row version during upload. A concurrent delete must then either
-- see the committed object or fail with a serialization error at higher
-- isolation levels. Compare paths as text, never cast object names to UUID.
create function public.can_upload_inspiration_object(object_name text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.inspiration_items i
  set storage_path = i.storage_path
  where i.storage_path = object_name
    and public.is_wedding_member(i.wedding_id);
  return found;
end;
$$;

revoke all on function public.can_upload_inspiration_object(text) from public, anon;
grant execute on function public.can_upload_inspiration_object(text) to authenticated;

-- A reserved row must remain until its Storage API deletion succeeds. This
-- also prevents cascading database deletion from silently orphaning an object.
create function public.prevent_inspiration_item_with_object_deletion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from storage.objects o
    where o.bucket_id = 'inspiration' and o.name = old.storage_path
  ) then
    raise exception 'Delete the inspiration object through the Storage API first'
      using errcode = '23503';
  end if;
  return old;
end;
$$;

revoke all on function public.prevent_inspiration_item_with_object_deletion() from public, anon, authenticated;
create trigger inspiration_items_require_object_cleanup
  before delete on public.inspiration_items
  for each row execute function public.prevent_inspiration_item_with_object_deletion();

create policy "members read inspiration objects" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'inspiration'
    and exists (
      select 1 from public.inspiration_items i
      where i.storage_path = name and public.is_wedding_member(i.wedding_id)
    )
  );

create policy "members upload inspiration objects" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'inspiration'
    and public.can_upload_inspiration_object(name)
  );

create policy "members delete inspiration objects" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'inspiration'
    and exists (
      select 1 from public.inspiration_items i
      where i.storage_path = name and public.is_wedding_member(i.wedding_id)
    )
  );
