ALTER TABLE public.hazard_reports ADD COLUMN photo_path text;
ALTER TABLE public.hazard_reports ADD CONSTRAINT hazard_reports_photo_path_owner
  CHECK (photo_path IS NULL OR photo_path LIKE (user_id::text || '/%'));

CREATE OR REPLACE FUNCTION public.hazard_photo_is_public(_path text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  select exists (
    select 1 from public.hazard_reports
    where photo_path = _path and status = 'approved'
  )
$$;
REVOKE ALL ON FUNCTION public.hazard_photo_is_public(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.hazard_photo_is_public(text) TO anon, authenticated;

CREATE POLICY "Users upload own hazard photos" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'hazard-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Owners and admins read hazard photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'hazard-photos' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin')));

CREATE POLICY "Anyone reads approved hazard photos" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'hazard-photos' AND public.hazard_photo_is_public(name));

CREATE POLICY "Owners and admins delete hazard photos" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'hazard-photos' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin')));