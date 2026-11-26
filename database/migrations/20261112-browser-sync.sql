CREATE TABLE IF NOT EXISTS public.browser_sync (
  user_id uuid PRIMARY KEY REFERENCES public."user"(id) ON DELETE CASCADE,
  revision bigint NOT NULL DEFAULT 0,
  records jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
