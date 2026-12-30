begin;
-- Public text only, no secrets. Existing RLS grants updates only to administrators.
ALTER TABLE public.czechly_site_71
  ADD COLUMN IF NOT EXISTS mission73_cs text NOT NULL DEFAULT '' CHECK (length(mission73_cs) <= 1200),
  ADD COLUMN IF NOT EXISTS mission73_ru text NOT NULL DEFAULT '' CHECK (length(mission73_ru) <= 1200),
  ADD COLUMN IF NOT EXISTS mission73_uk text NOT NULL DEFAULT '' CHECK (length(mission73_uk) <= 1200),
  ADD COLUMN IF NOT EXISTS mission73_en text NOT NULL DEFAULT '' CHECK (length(mission73_en) <= 1200),
  ADD COLUMN IF NOT EXISTS story73_cs text NOT NULL DEFAULT '' CHECK (length(story73_cs) <= 1200),
  ADD COLUMN IF NOT EXISTS story73_ru text NOT NULL DEFAULT '' CHECK (length(story73_ru) <= 1200),
  ADD COLUMN IF NOT EXISTS story73_uk text NOT NULL DEFAULT '' CHECK (length(story73_uk) <= 1200),
  ADD COLUMN IF NOT EXISTS story73_en text NOT NULL DEFAULT '' CHECK (length(story73_en) <= 1200),
  ADD COLUMN IF NOT EXISTS roadmap73_cs text NOT NULL DEFAULT '' CHECK (length(roadmap73_cs) <= 1200),
  ADD COLUMN IF NOT EXISTS roadmap73_ru text NOT NULL DEFAULT '' CHECK (length(roadmap73_ru) <= 1200),
  ADD COLUMN IF NOT EXISTS roadmap73_uk text NOT NULL DEFAULT '' CHECK (length(roadmap73_uk) <= 1200),
  ADD COLUMN IF NOT EXISTS roadmap73_en text NOT NULL DEFAULT '' CHECK (length(roadmap73_en) <= 1200),
  ADD COLUMN IF NOT EXISTS status73_cs text NOT NULL DEFAULT '' CHECK (length(status73_cs) <= 1200),
  ADD COLUMN IF NOT EXISTS status73_ru text NOT NULL DEFAULT '' CHECK (length(status73_ru) <= 1200),
  ADD COLUMN IF NOT EXISTS status73_uk text NOT NULL DEFAULT '' CHECK (length(status73_uk) <= 1200),
  ADD COLUMN IF NOT EXISTS status73_en text NOT NULL DEFAULT '' CHECK (length(status73_en) <= 1200);
GRANT UPDATE (mission73_cs, mission73_ru, mission73_uk, mission73_en, story73_cs, story73_ru, story73_uk, story73_en, roadmap73_cs, roadmap73_ru, roadmap73_uk, roadmap73_en, status73_cs, status73_ru, status73_uk, status73_en) ON public.czechly_site_71 TO authenticated;
commit;
