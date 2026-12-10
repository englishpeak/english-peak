begin;

create table if not exists public.teacher_alfred_settings (
  id smallint primary key check (id = 1),
  logo_path text check (logo_path ~ '^branding/logo-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(png|jpg|webp)$'),
  profile_path text check (profile_path ~ '^branding/profile-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(png|jpg|webp)$'),
  intro_text text not null default 'Ofrecemos soluciones completas para el aprendizaje de inglés, desde contenido gratuito hasta cursos personalizados y programas empresariales.'
    check (char_length(btrim(intro_text)) between 1 and 1200),
  background_color text not null default '#05052f' check (background_color ~ '^#[0-9a-fA-F]{6}$'),
  text_color text not null default '#ffffff' check (text_color ~ '^#[0-9a-fA-F]{6}$'),
  button_background_color text not null default '#ffffff' check (button_background_color ~ '^#[0-9a-fA-F]{6}$'),
  button_text_color text not null default '#05052f' check (button_text_color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teacher_alfred_links (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(btrim(label)) between 1 and 160),
  destination_url text check (
    char_length(destination_url) <= 2048
    and destination_url ~* '^https?://(\[[0-9a-f:.]+\]|[a-z0-9][a-z0-9._-]*)(:[0-9]{1,5})?([/?#][^[:space:][:cntrl:]\\]*)?$'
  ),
  is_active boolean not null default true,
  display_order integer not null check (display_order > 0),
  open_in_new_tab boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists teacher_alfred_links_display_order
  on public.teacher_alfred_links (display_order, id);

-- Seed only when the singleton is first created. Reruns preserve edits and deleted links.
with initial_settings as (
  insert into public.teacher_alfred_settings (id) values (1)
  on conflict (id) do nothing
  returning id
)
insert into public.teacher_alfred_links (label, destination_url, display_order)
select initial.label, initial.destination_url, initial.position
from initial_settings
cross join (values
  ('Clases de inglés en línea 📚🇺🇸', 'https://epeak.app/englishpeak', 1),
  ('Practica inglés gratis! 🌟', 'https://epeak.app/', 2),
  ('Business Services ✍🏼', null, 3),
  ('Canal de Whatsapp! 📲', null, 4),
  ('Canal de Telegram! 💬', null, 5)
) as initial(label, destination_url, position);

alter table public.teacher_alfred_settings enable row level security;
alter table public.teacher_alfred_links enable row level security;

revoke all on public.teacher_alfred_settings, public.teacher_alfred_links from public, anon, authenticated, service_role;
grant select on public.teacher_alfred_settings, public.teacher_alfred_links to anon, authenticated, service_role;
grant update (logo_path, profile_path, intro_text, background_color, text_color, button_background_color, button_text_color)
  on public.teacher_alfred_settings to authenticated;
grant insert (label, destination_url, is_active, open_in_new_tab),
  update (label, destination_url, is_active, open_in_new_tab, display_order), delete
  on public.teacher_alfred_links to authenticated;

-- The only writable public assets are these two kinds of branding files.
-- Uploads go through the authenticated image endpoint so it can validate the bytes first.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('teacheralfred-assets', 'teacheralfred-assets', true, 4194304, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public'
    and tablename = 'teacher_alfred_settings' and policyname = 'teacher_alfred_settings_read') then
    create policy teacher_alfred_settings_read on public.teacher_alfred_settings
      for select to anon, authenticated using (true);
    create policy teacher_alfred_settings_admin_update on public.teacher_alfred_settings
      for update to authenticated using ((select public.ep_is_admin())) with check ((select public.ep_is_admin()));
    create policy teacher_alfred_links_public_read on public.teacher_alfred_links
      for select to anon, authenticated using (is_active and destination_url is not null);
    create policy teacher_alfred_links_admin_manage on public.teacher_alfred_links
      for all to authenticated using ((select public.ep_is_admin())) with check ((select public.ep_is_admin()));
    create policy teacher_alfred_storage_admin_read on storage.objects
      for select to authenticated using (bucket_id = 'teacheralfred-assets' and (select public.ep_is_admin()));
    create policy teacher_alfred_storage_admin_delete on storage.objects
      for delete to authenticated using (
        bucket_id = 'teacheralfred-assets' and (select public.ep_is_admin())
        and not exists (
          select 1 from public.teacher_alfred_settings
          where logo_path = storage.objects.name or profile_path = storage.objects.name
        )
      );
  end if;
end;
$$;

create or replace trigger teacher_alfred_settings_touch_updated_at
  before update on public.teacher_alfred_settings
  for each row execute function public.english_peak_touch_updated_at();

create or replace trigger teacher_alfred_links_touch_updated_at
  before update on public.teacher_alfred_links
  for each row execute function public.english_peak_touch_updated_at();

create or replace function public.teacher_alfred_append_link()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  link_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('teacher_alfred_links', 0));
  select count(*), coalesce(max(display_order), 0) + 1
    into link_count, new.display_order from public.teacher_alfred_links;
  if link_count >= 500 then
    raise exception 'The Teacher Alfred link limit has been reached.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create or replace trigger teacher_alfred_links_append
  before insert on public.teacher_alfred_links
  for each row execute function public.teacher_alfred_append_link();

create or replace function public.teacher_alfred_reorder_links(ordered_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  changed_count integer;
begin
  if not public.ep_is_admin() then
    raise exception 'Admin access is required.' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('teacher_alfred_links', 0));
  if ordered_ids is null or cardinality(ordered_ids) > 500
    or cardinality(ordered_ids) <> (select count(*) from public.teacher_alfred_links)
    or cardinality(ordered_ids) <> (select count(distinct id) from unnest(ordered_ids) as ids(id)) then
    raise exception 'The link list changed. Reload before reordering.' using errcode = '40001';
  end if;

  update public.teacher_alfred_links as links
    set display_order = ids.position::integer
    from unnest(ordered_ids) with ordinality as ids(id, position)
    where links.id = ids.id;
  get diagnostics changed_count = row_count;
  if changed_count <> cardinality(ordered_ids) then
    raise exception 'The link list changed. Reload before reordering.' using errcode = '40001';
  end if;
end;
$$;

revoke all on function public.teacher_alfred_append_link() from public, anon, authenticated, service_role;
revoke all on function public.teacher_alfred_reorder_links(uuid[]) from public, anon, authenticated, service_role;
grant execute on function public.teacher_alfred_reorder_links(uuid[]) to authenticated;

notify pgrst, 'reload schema';
commit;
