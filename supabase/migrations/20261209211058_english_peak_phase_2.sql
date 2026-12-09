begin;

update public.english_peak_settings
set hero_headline = case when hero_headline = 'Tu inglés. Tu ritmo.' then 'Speak The Right Way.' else hero_headline end,
    payment_international = case when payment_international = 'PayPal para alumnos fuera de México.'
      then 'PayPal y Stripe para alumnos fuera de México.' else payment_international end
where id = 1 and (hero_headline = 'Tu inglés. Tu ritmo.' or payment_international = 'PayPal para alumnos fuera de México.');

lock table public.english_peak_teachers in share row exclusive mode;

-- Move Alfred to the end. Only re-space existing orders if the last slot is already at the integer limit.
with last_teacher as (
  select slug, display_order from public.english_peak_teachers order by display_order desc, id desc limit 1
), new_orders as (
  select teacher.id, case when last_teacher.display_order = 2147483647
    then row_number() over (order by teacher.slug = 'alfred', teacher.display_order, teacher.id) * 10
    else least(last_teacher.display_order::bigint + 10, 2147483647) end as position
  from public.english_peak_teachers teacher cross join last_teacher
  where last_teacher.slug <> 'alfred'
    and exists (select 1 from public.english_peak_teachers where slug = 'alfred')
    and (teacher.slug = 'alfred' or last_teacher.display_order = 2147483647)
)
update public.english_peak_teachers teacher set display_order = new_orders.position
from new_orders where teacher.id = new_orders.id and teacher.display_order <> new_orders.position;

create or replace function public.english_peak_default_teacher_order()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  last_teacher record;
  next_order bigint;
begin
  -- Serialize inserts and lock current rows before allocating a position around manual order edits.
  perform pg_advisory_xact_lock(hashtextextended('english_peak_teacher_order', 0));
  if new.display_order is not null then return new; end if;
  perform id from public.english_peak_teachers order by id for no key update;

  select id, slug, display_order into last_teacher
  from public.english_peak_teachers order by display_order desc, id desc limit 1;

  if last_teacher.slug = 'alfred' then
    select coalesce(max(display_order), -1)::bigint + 1 into next_order
    from public.english_peak_teachers where id <> last_teacher.id;
    if next_order < 2147483647 then
      new.display_order := next_order;
      if next_order >= last_teacher.display_order then
        update public.english_peak_teachers set display_order = least(next_order + 10, 2147483647)
        where id = last_teacher.id;
      end if;
      return new;
    end if;
  elsif last_teacher.display_order is null or last_teacher.display_order < 2147483647 then
    new.display_order := least(coalesce(last_teacher.display_order, 0)::bigint + 10, 2147483647);
    return new;
  end if;

  -- Make room at the integer limit while preserving the configured relative order.
  with ranks as (
    select id, row_number() over (order by display_order, id) * 10 as position from public.english_peak_teachers
  )
  update public.english_peak_teachers teacher set display_order = ranks.position
  from ranks where teacher.id = ranks.id and teacher.display_order <> ranks.position;

  select max(display_order) + case when last_teacher.slug = 'alfred' then -1 else 10 end into new.display_order
  from public.english_peak_teachers;
  return new;
end;
$$;

revoke all on function public.english_peak_default_teacher_order() from public, anon, authenticated;
create or replace trigger english_peak_default_teacher_order before insert on public.english_peak_teachers
for each row execute function public.english_peak_default_teacher_order();

commit;
