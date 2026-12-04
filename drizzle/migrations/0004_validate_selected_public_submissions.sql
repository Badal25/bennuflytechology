DROP POLICY IF EXISTS "validated public contact lead submission" ON public.leads;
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
    AND (phone IS NULL OR char_length(phone) <= 30)
    AND (company IS NULL OR char_length(company) <= 120)
    AND (service IS NULL OR char_length(service) <= 120)
    AND (budget IS NULL OR char_length(budget) <= 80)
    AND (timeline IS NULL OR char_length(timeline) <= 80)
    AND message IS NOT NULL
    AND char_length(btrim(message)) BETWEEN 10 AND 2000
  );

DROP POLICY IF EXISTS "anyone subscribe" ON public.newsletter_subscribers;
CREATE POLICY "validated public newsletter signup" ON public.newsletter_subscribers
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    email = lower(btrim(email))
    AND char_length(email) BETWEEN 5 AND 255
    AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND (name IS NULL OR (name = btrim(name) AND char_length(name) BETWEEN 1 AND 80))
    AND status = 'subscribed'
  );

DROP POLICY IF EXISTS "anyone can apply" ON public.job_applications;
CREATE POLICY "validated public job applications" ON public.job_applications
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    full_name = btrim(full_name)
    AND char_length(full_name) BETWEEN 2 AND 100
    AND email = lower(btrim(email))
    AND char_length(email) BETWEEN 5 AND 255
    AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND (phone IS NULL OR char_length(phone) <= 30)
    AND (location IS NULL OR char_length(location) <= 120)
    AND (experience IS NULL OR char_length(experience) <= 120)
    AND (education IS NULL OR char_length(education) <= 200)
    AND (skills IS NULL OR char_length(skills) <= 500)
    AND (linkedin_url IS NULL OR (char_length(linkedin_url) <= 255 AND linkedin_url ~* '^https?://'))
    AND (github_url IS NULL OR (char_length(github_url) <= 255 AND github_url ~* '^https?://'))
    AND (portfolio_url IS NULL OR (char_length(portfolio_url) <= 255 AND portfolio_url ~* '^https?://'))
    AND (cover_letter IS NULL OR char_length(cover_letter) <= 3000)
    AND (resume_path IS NULL OR resume_path ~* '^(job-applications/)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx)$')
    AND status = 'NEW'
    AND internal_notes IS NULL
    AND interview_date IS NULL
    AND application_number = 'BNF-JOB-' || upper(substr(replace(id::text, '-', ''), 1, 8))
    AND (
      (job_id IS NULL AND (position IS NULL OR char_length(position) <= 120))
      OR
      (job_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.jobs AS j
        WHERE j.id = job_applications.job_id
          AND j.status = 'published'
          AND j.title = job_applications.position
      ))
    )
  );

DROP POLICY IF EXISTS "Anyone can submit an internship application" ON public.internship_applications;
CREATE POLICY "validated public internship applications" ON public.internship_applications
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    full_name = btrim(full_name)
    AND char_length(full_name) BETWEEN 2 AND 100
    AND email = lower(btrim(email))
    AND char_length(email) BETWEEN 5 AND 255
    AND email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    AND char_length(phone) BETWEEN 6 AND 30
    AND char_length(college) BETWEEN 2 AND 160
    AND char_length(course) BETWEEN 2 AND 160
    AND graduation_year ~ '^(19|20)[0-9]{2}$'
    AND char_length(skills) BETWEEN 2 AND 500
    AND char_length(interested_domain) BETWEEN 2 AND 120
    AND (linkedin_url IS NULL OR (char_length(linkedin_url) <= 255 AND linkedin_url ~* '^https?://'))
    AND (github_url IS NULL OR (char_length(github_url) <= 255 AND github_url ~* '^https?://'))
    AND (portfolio_url IS NULL OR (char_length(portfolio_url) <= 255 AND portfolio_url ~* '^https?://'))
    AND char_length(motivation) BETWEEN 20 AND 2000
    AND resume_path ~* '^internships/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx)$'
    AND status = 'New'
    AND internal_notes IS NULL
    AND application_number = 'BNF-APP-' || upper(substr(replace(id::text, '-', ''), 1, 8))
    AND (
      (program_id IS NULL AND program_name IS NULL)
      OR
      (program_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.learning_programs AS p
        WHERE p.id = internship_applications.program_id
          AND p.status = 'published'
          AND p.name = internship_applications.program_name
      ))
    )
  );

DROP POLICY IF EXISTS "read media objects" ON storage.objects;
CREATE POLICY "staff read media objects" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND (SELECT public.is_staff((SELECT auth.uid()))));