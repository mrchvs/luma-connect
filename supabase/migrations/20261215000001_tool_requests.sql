-- Demand-test answers from the public /tools landing page.
-- Writes happen only through the submit-tool-interest edge function (service role),
-- so no public INSERT policy is exposed here.
CREATE TABLE IF NOT EXISTS public.tool_requests (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email            TEXT NOT NULL,
  tools            TEXT[] NOT NULL,
  business_type    TEXT NOT NULL,
  current_tools    TEXT[] NOT NULL DEFAULT '{}',
  pain_point       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.tool_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read tool requests"
  ON public.tool_requests FOR SELECT
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    OR has_role(auth.uid(), 'owner'::app_role)
  );

CREATE INDEX IF NOT EXISTS tool_requests_created_idx ON public.tool_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS tool_requests_email_idx ON public.tool_requests (email);
