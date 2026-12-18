-- Adds "The Valentine Jacket" as a DRAFT, with its film and two photos.
-- Run once: Supabase → SQL Editor → New query → paste this → Run.
-- Then open Studio → Pieces, edit the words, tick "Published" and save.
-- Running it twice does nothing the second time.
--
-- The film and photos live in the site itself (assets/pieces/valentine-jacket/),
-- so they don't use up your Supabase storage or bandwidth.

insert into pieces (slug, title, category_id, lead, textile, story_textile, story_technique, quote, details, images, made_on, featured, commissionable, published)
values (
  'valentine-jacket',
  'The Valentine Jacket',
  (select id from categories where slug = 'jacket' limit 1),
  $$A cropped wool jacket in deep cranberry, made as a Valentine's gift.$$,
  $$Wool, hand-dyed cranberry$$,
  $$It began as a length of green wool that nobody would have chosen. I dyed it in the workroom until it came out this deep cranberry.$$,
  $$There was no bought pattern. I took her measurements, drafted the pattern myself on brown paper, cut the wool, and sewed it on my old machine. Collarless, cropped, with four buttons down the front.$$,
  $$Look what my Valentine made me!$$,
  '[{"label": "Collar", "value": "None"}, {"label": "Closure", "value": "Four buttons"}, {"label": "Pattern", "value": "Drafted to her measurements"}]'::jsonb,
  '["assets/pieces/valentine-jacket/film.mp4", "assets/pieces/valentine-jacket/front.jpg", "assets/pieces/valentine-jacket/turn.jpg"]'::jsonb,
  'January 2026',
  false,
  true,
  false
)
on conflict (slug) do nothing;
