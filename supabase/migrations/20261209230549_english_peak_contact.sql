begin;

alter table public.english_peak_settings
  add column if not exists facebook_url text,
  add column if not exists facebook_enabled boolean not null default false,
  add column if not exists instagram_url text,
  add column if not exists instagram_enabled boolean not null default false,
  add column if not exists tiktok_url text,
  add column if not exists tiktok_enabled boolean not null default false,
  add column if not exists youtube_url text,
  add column if not exists youtube_enabled boolean not null default false,
  add column if not exists footer_description text not null default 'Aprende inglés de manera personalizada, divertida y efectiva.',
  add column if not exists contact_form_heading text not null default 'Contáctanos',
  add column if not exists contact_form_description text not null default 'Nos encantará saber de ti. Envíanos un mensaje y te responderemos lo antes posible.';

grant select (
  facebook_url, facebook_enabled, instagram_url, instagram_enabled, tiktok_url, tiktok_enabled,
  youtube_url, youtube_enabled, footer_description, contact_form_heading, contact_form_description
) on public.english_peak_settings to anon, authenticated;
grant update (
  facebook_url, facebook_enabled, instagram_url, instagram_enabled, tiktok_url, tiktok_enabled,
  youtube_url, youtube_enabled, footer_description, contact_form_heading, contact_form_description
) on public.english_peak_settings to authenticated;

create table if not exists public.english_peak_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  whatsapp text check (whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'resolved', 'archived')),
  admin_notes text not null default '' check (char_length(admin_notes) <= 5000),
  email_delivery_status text not null default 'pending' check (email_delivery_status in ('pending', 'accepted', 'failed')),
  email_provider_message_id text,
  email_sent_at timestamptz,
  email_attempt_count integer not null default 0,
  email_attempt_started_at timestamptz,
  email_uncertain_since timestamptz,
  email_error text check (email_error in ('configuration', 'provider', 'unconfirmed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  read_at timestamptz,
  resolved_at timestamptz,
  request_hash text not null check (request_hash ~ '^[a-f0-9]{64}$'),
  client_hash text not null check (client_hash ~ '^[a-f0-9]{64}$')
);

create index if not exists english_peak_contact_recent on public.english_peak_contact_messages (created_at desc);
create index if not exists english_peak_contact_client on public.english_peak_contact_messages (client_hash, created_at desc);
create index if not exists english_peak_contact_request on public.english_peak_contact_messages (request_hash, created_at desc);
create index if not exists english_peak_contact_status on public.english_peak_contact_messages (status, created_at desc);

alter table public.english_peak_contact_messages enable row level security;
revoke all on table public.english_peak_contact_messages from public, anon, authenticated;
grant select (
  id, name, email, whatsapp, message, status, admin_notes, email_delivery_status, email_provider_message_id,
  email_sent_at, email_attempt_count, email_attempt_started_at, email_uncertain_since, email_error, created_at,
  updated_at, read_at, resolved_at
), update (status, read_at, resolved_at, admin_notes), delete
on public.english_peak_contact_messages to authenticated;
grant select, insert, update on public.english_peak_contact_messages to service_role;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public'
    and tablename = 'english_peak_contact_messages' and policyname = 'admin_read') then
    create policy admin_read on public.english_peak_contact_messages for select to authenticated
    using ((select public.ep_is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public'
    and tablename = 'english_peak_contact_messages' and policyname = 'admin_update') then
    create policy admin_update on public.english_peak_contact_messages for update to authenticated
    using ((select public.ep_is_admin())) with check ((select public.ep_is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public'
    and tablename = 'english_peak_contact_messages' and policyname = 'admin_delete') then
    create policy admin_delete on public.english_peak_contact_messages for delete to authenticated
    using ((select public.ep_is_admin()));
  end if;
end;
$$;

create or replace trigger english_peak_touch_updated_at before update on public.english_peak_contact_messages
for each row execute function public.english_peak_touch_updated_at();

-- The service endpoint supplies keyed hashes. Serialize admission so concurrent submissions share the same limits.
create or replace function public.english_peak_accept_contact(
  p_name text, p_email text, p_whatsapp text, p_message text, p_request_hash text, p_client_hash text
)
returns table (message_id uuid, created boolean)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cutoff timestamptz := now() - interval '15 minutes';
  existing_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('english_peak_accept_contact', 0));

  select m.id into existing_id from public.english_peak_contact_messages m
  where m.request_hash = p_request_hash and m.created_at > cutoff order by m.created_at desc limit 1;
  if found then
    return query select existing_id, false;
    return;
  end if;

  if (select count(*) from public.english_peak_contact_messages m where m.client_hash = p_client_hash and m.created_at > cutoff) >= 5
    or (select count(*) from public.english_peak_contact_messages m where m.created_at > cutoff) >= 60 then
    return;
  end if;

  return query
    insert into public.english_peak_contact_messages (name, email, whatsapp, message, request_hash, client_hash)
    values (p_name, p_email, p_whatsapp, p_message, p_request_hash, p_client_hash)
    returning id, true;
end;
$$;

-- Reserve an attempt atomically. Uncertain sends keep the same Resend key within its 24-hour retention window.
create or replace function public.english_peak_claim_contact_email(p_id uuid, p_provider_ready boolean)
returns table (
  id uuid, name text, email text, whatsapp text, message text, created_at timestamptz,
  attempt integer, previous_uncertainty timestamptz, uncertainty timestamptz
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  enquiry public.english_peak_contact_messages%rowtype;
begin
  select * into enquiry from public.english_peak_contact_messages m where m.id = p_id for update;
  if not found or enquiry.email_delivery_status = 'accepted'
    or enquiry.email_attempt_started_at > now() - interval '1 minute'
    or enquiry.email_uncertain_since < now() - interval '23 hours' then
    return;
  end if;

  return query
    update public.english_peak_contact_messages m set
      email_attempt_count = m.email_attempt_count + 1,
      email_attempt_started_at = now(),
      email_uncertain_since = case when p_provider_ready then coalesce(m.email_uncertain_since, now()) else m.email_uncertain_since end
    where m.id = p_id
    returning m.id, m.name, m.email, m.whatsapp, m.message, m.created_at, m.email_attempt_count,
      enquiry.email_uncertain_since, m.email_uncertain_since;
end;
$$;

create or replace function public.english_peak_contact_inbox(p_search text, p_status text, p_offset integer)
returns table (
  id uuid, name text, email text, whatsapp text, preview text, created_at timestamptz, status text,
  email_delivery_status text
)
language sql
stable
security invoker
set search_path = ''
as $$
  select m.id, m.name, m.email, m.whatsapp, left(m.message, 120), m.created_at, m.status, m.email_delivery_status
  from public.english_peak_contact_messages m
  where (p_status is null or m.status = p_status)
    and (coalesce(p_search, '') = '' or strpos(lower(m.name), lower(p_search)) > 0 or strpos(lower(m.email), lower(p_search)) > 0)
  order by m.created_at desc, m.id desc
  limit 26 offset greatest(p_offset, 0);
$$;

revoke all on function public.english_peak_accept_contact(text, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.english_peak_claim_contact_email(uuid, boolean) from public, anon, authenticated;
revoke all on function public.english_peak_contact_inbox(text, text, integer) from public, anon;
grant execute on function public.english_peak_accept_contact(text, text, text, text, text, text) to service_role;
grant execute on function public.english_peak_claim_contact_email(uuid, boolean) to service_role;
grant execute on function public.english_peak_contact_inbox(text, text, integer) to authenticated;

notify pgrst, 'reload schema';
commit;
