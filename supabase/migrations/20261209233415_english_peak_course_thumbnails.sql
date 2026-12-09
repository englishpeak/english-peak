alter table public.english_peak_courses
  add column thumbnail_path text
  check (thumbnail_path ~ '^(/[^/]|https?://[^/?#[:space:][:cntrl:]\\])' and thumbnail_path !~ '[[:space:][:cntrl:]\\]');

update public.english_peak_courses as course
set thumbnail_path = thumbnail.path
from (values
  ('general-english', '/images/englishpeak/thumbnails/general.jpg'),
  ('conversational-english', '/images/englishpeak/thumbnails/conversational.jpg'),
  ('business-english', '/images/englishpeak/thumbnails/business.jpg'),
  ('test-preparation', '/images/englishpeak/thumbnails/test.jpg')
) as thumbnail (slug, path)
where course.slug = thumbnail.slug and course.thumbnail_path is null;

grant select (thumbnail_path) on public.english_peak_courses to anon, authenticated;
grant update (thumbnail_path) on public.english_peak_courses to authenticated;
