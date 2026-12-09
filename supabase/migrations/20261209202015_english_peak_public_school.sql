begin;

-- The settings table is created in the same transaction as all initial data.
-- Its existence prevents reseeding even if an administrator later removes a row.
select pg_advisory_xact_lock(hashtextextended('english_peak_public_school', 0));
create temporary table english_peak_initial_install on commit drop as
select to_regclass('public.english_peak_settings') is null as seed;

-- ep_is_admin() trusts profiles.is_admin. Keep those grants and the identity
-- they belong to managed by the database owner or the server-side service role.
create or replace function public.protect_profile_admin_flag()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') or auth.jwt()->>'role' in ('anon', 'authenticated') then
    if tg_op = 'INSERT' and new.is_admin is true then
      raise exception using errcode = '42501', message = 'Administrator grants require a trusted server role';
    elsif tg_op = 'UPDATE' and (
      (new.is_admin is true) is distinct from (old.is_admin is true)
      or (old.is_admin is true and new.id is distinct from old.id)
    ) then
      raise exception using errcode = '42501', message = 'Administrator grants require a trusted server role';
    elsif tg_op = 'DELETE' and old.is_admin is true then
      raise exception using errcode = '42501', message = 'Administrator profiles require a trusted server role for deletion';
    end if;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function public.protect_profile_admin_flag() from public, anon, authenticated;
create or replace trigger protect_profile_admin_flag before insert or update or delete on public.profiles
for each row execute function public.protect_profile_admin_flag();

create table if not exists public.english_peak_settings (
  id smallint primary key default 1 check (id = 1),
  hourly_mxn numeric not null check (hourly_mxn between 0 and 999999.99 and hourly_mxn = round(hourly_mxn, 2)),
  hourly_usd numeric not null check (hourly_usd between 0 and 999999.99 and hourly_usd = round(hourly_usd, 2)),
  estimated_weeks numeric not null check (estimated_weeks between 0.01 and 5 and estimated_weeks = round(estimated_weeks, 2)),
  min_weekly_classes smallint not null check (min_weekly_classes between 1 and 30),
  max_weekly_classes smallint not null check (max_weekly_classes between min_weekly_classes and 30),
  paypal_surcharge numeric not null check (paypal_surcharge between 0 and 100 and paypal_surcharge = round(paypal_surcharge, 2)),
  allow_individual boolean not null default true,
  allow_pairs boolean not null default true,
  pricing_disclaimer text not null check (
    btrim(pricing_disclaimer) <> '' and strpos(pricing_disclaimer, '{weeks}') > 0
  ),
  payment_mexico text not null check (btrim(payment_mexico) <> ''),
  payment_international text not null check (btrim(payment_international) <> ''),
  hero_headline text not null check (btrim(hero_headline) <> ''),
  hero_description text not null check (btrim(hero_description) <> ''),
  school_description text not null check (btrim(school_description) <> ''),
  core_values jsonb not null check (
    case when jsonb_typeof(core_values) = 'array' then
      jsonb_array_length(core_values) = 4
      and not jsonb_path_exists(core_values, 'strict $[*] ? (@.type() != "object")')
      and not jsonb_path_exists(core_values, 'strict $[*] ? (!(exists (@.title) && exists (@.description)))')
      and not jsonb_path_exists(core_values, 'strict $[*] ? (@.title.type() != "string" || @.description.type() != "string" || @.title like_regex "^\\s*$" || @.description like_regex "^\\s*$")')
    else false end
  ),
  evolve_description text not null check (btrim(evolve_description) <> ''),
  final_heading text not null check (btrim(final_heading) <> ''),
  final_description text not null check (btrim(final_description) <> ''),
  cancellation_notice_hours smallint not null check (cancellation_notice_hours >= 0),
  rescheduling_policy text not null check (btrim(rescheduling_policy) <> ''),
  placement_information text not null check (btrim(placement_information) <> ''),
  duration_information text not null check (btrim(duration_information) <> ''),
  contact_url text check (contact_url ~ '^https?://[^/?#@[:space:][:cntrl:]\\]+([/?#][^[:space:][:cntrl:]\\]*)?$'),
  whatsapp_number text check (whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  contact_email text check (contact_email ~ '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$'),
  evolve_url text check (evolve_url ~ '^https?://[^/?#@[:space:][:cntrl:]\\]+([/?#][^[:space:][:cntrl:]\\]*)?$'),
  primary_cta_label text not null check (btrim(primary_cta_label) <> ''),
  secondary_cta_label text not null check (btrim(secondary_cta_label) <> ''),
  pricing_cta_label text not null check (btrim(pricing_cta_label) <> ''),
  show_testimonials boolean not null default true,
  show_team boolean not null default true,
  show_pricing boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.english_peak_teachers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  display_name text not null check (btrim(display_name) <> ''),
  academic_title text not null check (btrim(academic_title) <> ''),
  experience_years smallint not null check (experience_years >= 0),
  biography text,
  specialisations text,
  photo_path text check (photo_path ~ '^(/[^/]|https?://[^/?#[:space:][:cntrl:]\\])' and photo_path !~ '[[:space:][:cntrl:]\\]'),
  favourite_artist text,
  favourite_colour text,
  favourite_snack text,
  pineapple_answer text,
  favourite_word text,
  pronunciation text,
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.english_peak_courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (btrim(title) <> ''),
  description text not null check (btrim(description) <> ''),
  audience text,
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.english_peak_faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (btrim(question) <> ''),
  answer text not null default '',
  answer_kind text not null default 'text' check (
    answer_kind in ('text', 'pricing', 'formats', 'placement', 'duration', 'rescheduling', 'payment')
    and (answer_kind <> 'text' or btrim(answer) <> '')
  ),
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.english_peak_testimonials (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (btrim(display_name) <> ''),
  quote text not null check (btrim(quote) <> ''),
  testimonial_date date check (testimonial_date between date '0001-01-01' and date '9999-12-31'),
  source text,
  display_order integer not null default 0 check (display_order >= 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.english_peak_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.english_peak_touch_updated_at() from public, anon, authenticated;

-- Shared administrative policies. The application uses the existing profiles-based
-- admin check. Public policies below grant read access to published rows only.
do $$
declare
  resource text;
  rule record;
begin
  foreach resource in array array[
    'english_peak_settings', 'english_peak_teachers', 'english_peak_courses',
    'english_peak_faqs', 'english_peak_testimonials'
  ] loop
    execute format('alter table public.%I enable row level security', resource);
    execute format('revoke all on table public.%I from public, anon, authenticated', resource);

    execute format(
      'create or replace trigger english_peak_touch_updated_at before update on public.%I
       for each row execute function public.english_peak_touch_updated_at()', resource
    );

    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = resource and policyname = 'admin_read') then
      execute format(
        'create policy admin_read on public.%I for select to authenticated
         using ((select public.ep_is_admin()))', resource
      );
    end if;
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = resource and policyname = 'admin_update') then
      execute format(
        'create policy admin_update on public.%I for update to authenticated
         using ((select public.ep_is_admin())) with check ((select public.ep_is_admin()))', resource
      );
    end if;
  end loop;

  foreach resource in array array[
    'english_peak_teachers', 'english_peak_faqs', 'english_peak_testimonials'
  ] loop
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = resource and policyname = 'admin_insert') then
      execute format(
        'create policy admin_insert on public.%I for insert to authenticated
         with check ((select public.ep_is_admin()))', resource
      );
    end if;
  end loop;

  for rule in select * from (values
    ('english_peak_settings', 'id = 1'),
    ('english_peak_teachers', 'is_active and (select show_team from public.english_peak_settings where id = 1)'),
    ('english_peak_courses', 'is_active'),
    ('english_peak_faqs', 'is_active'),
    ('english_peak_testimonials', 'is_active and (select show_testimonials from public.english_peak_settings where id = 1)')
  ) as rules(table_name, predicate) loop
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = rule.table_name and policyname = 'public_read') then
      execute format('create policy public_read on public.%I for select to anon, authenticated using (%s)', rule.table_name, rule.predicate);
    end if;
  end loop;
end;
$$;

-- Publish only content columns. Timestamps are internal and no client role
-- receives DELETE. IDs, course slugs, and FAQ answer kinds are immutable via API.
grant select (
  id, hourly_mxn, hourly_usd, estimated_weeks, min_weekly_classes, max_weekly_classes,
  paypal_surcharge, allow_individual, allow_pairs, pricing_disclaimer, payment_mexico, payment_international,
  hero_headline, hero_description, school_description, core_values, evolve_description, final_heading, final_description,
  cancellation_notice_hours, rescheduling_policy, placement_information, duration_information,
  contact_url, whatsapp_number, contact_email, evolve_url, primary_cta_label, secondary_cta_label, pricing_cta_label,
  show_testimonials, show_team, show_pricing
) on public.english_peak_settings to anon, authenticated;
grant update (
  hourly_mxn, hourly_usd, estimated_weeks, min_weekly_classes, max_weekly_classes,
  paypal_surcharge, allow_individual, allow_pairs, pricing_disclaimer, payment_mexico, payment_international,
  hero_headline, hero_description, school_description, core_values, evolve_description, final_heading, final_description,
  cancellation_notice_hours, rescheduling_policy, placement_information, duration_information,
  contact_url, whatsapp_number, contact_email, evolve_url, primary_cta_label, secondary_cta_label, pricing_cta_label,
  show_testimonials, show_team, show_pricing
) on public.english_peak_settings to authenticated;

grant select (
  id, slug, display_name, academic_title, experience_years, biography, specialisations,
  photo_path, favourite_artist, favourite_colour, favourite_snack, pineapple_answer,
  favourite_word, pronunciation, display_order, is_active
) on public.english_peak_teachers to anon, authenticated;
grant insert (
  slug, display_name, academic_title, experience_years, biography, specialisations,
  photo_path, favourite_artist, favourite_colour, favourite_snack, pineapple_answer,
  favourite_word, pronunciation, display_order, is_active
), update (
  slug, display_name, academic_title, experience_years, biography, specialisations,
  photo_path, favourite_artist, favourite_colour, favourite_snack, pineapple_answer,
  favourite_word, pronunciation, display_order, is_active
) on public.english_peak_teachers to authenticated;

grant select (id, slug, title, description, audience, display_order, is_active)
on public.english_peak_courses to anon, authenticated;
grant update (title, description, audience, display_order, is_active)
on public.english_peak_courses to authenticated;

grant select (id, question, answer, answer_kind, display_order, is_active)
on public.english_peak_faqs to anon, authenticated;
grant insert (question, answer, display_order, is_active), update (question, answer, display_order, is_active)
on public.english_peak_faqs to authenticated;

grant select (id, display_name, quote, testimonial_date, source, display_order, is_active)
on public.english_peak_testimonials to anon, authenticated;
grant insert (display_name, quote, testimonial_date, source, display_order, is_active),
      update (display_name, quote, testimonial_date, source, display_order, is_active)
on public.english_peak_testimonials to authenticated;

insert into public.english_peak_settings (
  hourly_mxn, hourly_usd, estimated_weeks, min_weekly_classes, max_weekly_classes, paypal_surcharge,
  pricing_disclaimer, payment_mexico, payment_international,
  hero_headline, hero_description, school_description, core_values, evolve_description, final_heading, final_description,
  cancellation_notice_hours, rescheduling_policy, placement_information, duration_information,
  primary_cta_label, secondary_cta_label, pricing_cta_label
)
select
  315, 18, 4, 1, 5, 6,
  'Las mensualidades son aproximadas y se calculan con base en {weeks} semanas de clases.',
  'Transferencia o depósito bancario para alumnos en México.',
  'PayPal para alumnos fuera de México.',
  'Tu inglés. Tu ritmo.',
  'Clases de inglés en línea con profesores reales, atención personalizada y un enfoque especial en la comunicación oral.',
  'Aprende inglés con un profesor que te acompaña y con clases pensadas para que uses el idioma desde el primer día.',
  '[
    {"title":"Servicio de cinco diamantes","description":"Atención personalizada y una experiencia de servicio de alta calidad."},
    {"title":"Calidad académica","description":"Clases estructuradas, objetivos claros y materiales diseñados para desarrollar tus habilidades en el idioma."},
    {"title":"Aprendizaje divertido y relajado","description":"Un ambiente cómodo en el que puedas aprender, participar y cometer errores sin miedo."},
    {"title":"Más tiempo hablando inglés","description":"Priorizamos el tiempo de participación oral del alumno para desarrollar su confianza y fluidez."}
  ]'::jsonb,
  E'Evolve, desarrollado por Cambridge University Press, consta de seis volúmenes. El programa desarrolla speaking, listening, reading y writing, con especial énfasis en hablar inglés.\n\nAvanzas según tu nivel, tus objetivos y tu ritmo de aprendizaje.',
  'Tu siguiente paso empieza aquí.',
  'Cuéntanos cuáles son tus objetivos y consulta los horarios disponibles para comenzar tus clases de inglés con nosotros.',
  4,
  E'Si la notificación se realiza con menos tiempo, la clase se considerará como falta y no será reprogramada.\n\nEn situaciones de fuerza mayor, la decisión de reprogramar quedará a discreción del profesor.',
  'Si ya tienes conocimientos del idioma, antes de comenzar recibirás el Evolve Placement Test para determinar en qué libro y unidad iniciar. Este examen evalúa listening, reading y language use.',
  E'Depende de tu nivel inicial, progreso individual y número de clases por semana. Como referencia, un estudiante que comienza desde cero y toma cuatro clases semanales puede completar el programa en aproximadamente tres años. Para un estudiante que comienza en un nivel intermedio, la referencia es de aproximadamente dos años.\n\nEstos plazos son orientativos y no constituyen una garantía.',
  'Consulta la agenda', 'Conoce al equipo', 'Ver precios'
from pg_temp.english_peak_initial_install where seed
on conflict (id) do nothing;

insert into public.english_peak_courses (slug, title, description, audience, display_order, is_active)
select initial.*, true
from (values
  ('general-english', 'General English', 'Desarrolla las cuatro habilidades del idioma —speaking, listening, reading y writing— con el programa Evolve de Cambridge University Press y un enfoque especial en la comunicación oral.', null, 10),
  ('conversational-english', 'Conversational English', 'Mejora tu fluidez, confianza y vocabulario mediante conversaciones naturales, actividades comunicativas y temas de interés. Ideal para estudiantes de nivel intermedio o avanzado.', null, 20),
  ('business-english', 'Business English', 'Desarrolla las habilidades de comunicación que necesitas en el entorno profesional: reuniones, presentaciones, entrevistas y conversaciones de trabajo.', null, 30),
  ('test-preparation', 'Test Preparation', 'Prepárate para el TOEFL y otros exámenes de certificación del idioma mediante actividades enfocadas en las habilidades y estrategias necesarias para cada examen.', null, 40)
) as initial
where (select seed from pg_temp.english_peak_initial_install)
on conflict (slug) do nothing;

insert into public.english_peak_teachers (
  slug, display_name, academic_title, experience_years, favourite_artist, favourite_colour,
  favourite_snack, pineapple_answer, favourite_word, display_order, photo_path, is_active
)
select initial.*, '/images/englishpeak/teachers/' || initial.slug || '.jpg', true
from (values
  ('alfred', 'Teacher Alfred', 'Headmaster & Professor', 11, 'Oasis', 'Black', 'Guacamole', 'Absolutely not!', 'Comfortable', 10),
  ('esteban', 'Prof. Esteban', 'Associate Professor', 11, 'U2 & Guns N'' Roses', 'Blue', 'Fruit', 'Yes', 'He''s still thinking about it.', 20),
  ('tony', 'Teacher Tony', 'Associate Professor', 9, 'Breaking Benjamin', 'Light blue', 'Chicken nuggets', 'Nooo!', 'Axolotl', 30),
  ('salvador', 'Teacher Salvador', 'Associate Professor', 9, 'My Chemical Romance', 'Azure', 'Chips or fries', 'Sure! And guacamole too.', 'Barbecue', 40),
  ('joab', 'Teacher Joab', 'Associate Professor', 4, 'Coldplay', 'Light blue', 'Popcorn', 'In every lifetime!', 'Rendezvous', 50),
  ('mirna', 'Teacher Mirna', 'Associate Professor', 1, 'Eminem and Taylor Swift', 'Green', 'Fruit', 'Yes', 'Schedule', 60),
  ('alex', 'Miss Alex', 'Jr. Professor', 3, 'Harry Styles & One Direction', 'Purple', 'Boneless wings', 'Yes!', 'Microwave', 70),
  ('sonia', 'Miss Sonia', 'Jr. Professor', 2, 'The Strokes', 'Black', 'Chocolate candy bar', 'Nope!', 'Ethereal', 80)
) as initial (slug, display_name, academic_title, experience_years, favourite_artist, favourite_colour,
              favourite_snack, pineapple_answer, favourite_word, display_order)
where (select seed from pg_temp.english_peak_initial_install)
on conflict (slug) do nothing;

insert into public.english_peak_faqs (question, answer, answer_kind, display_order, is_active)
select initial.*, true
from (values
  ('¿En qué plataforma se toman las clases?', 'Todas nuestras clases se imparten en línea a través de Google Meet.', 'text', 10),
  ('¿Qué libro o programa se utiliza?', 'Utilizamos Evolve de Cambridge University Press, un programa de seis libros que desarrolla las cuatro habilidades del idioma, con especial énfasis en el speaking.', 'text', 20),
  ('¿Cuánto cuestan las clases?', '', 'pricing', 30),
  ('¿Puedo tomar clases con otra persona?', '', 'formats', 40),
  ('¿Me harán un examen de colocación?', '', 'placement', 50),
  ('¿Cuánto tiempo dura el curso?', '', 'duration', 60),
  ('¿Puedo tomar clases exclusivamente conversacionales?', 'Sí. Contamos con clases 100% conversacionales para estudiantes de nivel intermedio o avanzado que desean mejorar su fluidez.', 'text', 70),
  ('¿Ofrecen preparación para el TOEFL?', 'Sí. Contamos con clases enfocadas en la preparación para el TOEFL y otros exámenes de certificación del idioma.', 'text', 80),
  ('¿Qué pasa si no puedo asistir a una clase?', '', 'rescheduling', 90),
  ('¿Cómo puedo pagar mis clases?', '', 'payment', 100)
) as initial
where (select seed from pg_temp.english_peak_initial_install);

notify pgrst, 'reload schema';
commit;
