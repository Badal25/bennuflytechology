DROP POLICY IF EXISTS "public read media" ON public.media;
REVOKE SELECT ON public.media FROM anon;

DROP POLICY IF EXISTS "public read seo" ON public.seo_settings;
REVOKE SELECT ON public.seo_settings FROM anon;

DROP POLICY IF EXISTS "anyone create quote" ON public.quote_requests;
REVOKE INSERT ON public.quote_requests FROM anon;

DROP POLICY IF EXISTS "anyone can create lead" ON public.leads;
CREATE POLICY "validated public contact lead submission" ON public.leads
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    source = 'contact'
    AND status = 'NEW'
    AND internal_notes IS NULL
    AND name = btrim(name)
    AND char_length(name) BETWEEN 2 AND 100
    AND email = lower(btrim(email))
    AND char_length(email) BETWEEN 5 AND 255
    AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND phone IS NULL OR (char_length(phone) <= 30)
  );
