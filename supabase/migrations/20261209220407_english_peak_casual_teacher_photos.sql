begin;

alter table public.english_peak_teachers
  add column if not exists casual_photo_path text
    check (casual_photo_path ~ '^(/[^/]|https?://[^/?#[:space:][:cntrl:]\\])' and casual_photo_path !~ '[[:space:][:cntrl:]\\]');

grant select (casual_photo_path) on public.english_peak_teachers to anon, authenticated;
grant insert (casual_photo_path), update (casual_photo_path) on public.english_peak_teachers to authenticated;

-- Salvador's uploaded casual portrait uses a PNG extension.
update public.english_peak_teachers
set casual_photo_path = '/images/englishpeak/teachers/casualpics/salvador.png'
where slug = 'salvador' and casual_photo_path is null;

notify pgrst, 'reload schema';
commit;
