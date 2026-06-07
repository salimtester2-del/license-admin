-- RLS Policies for Admins Table
CREATE POLICY "Admins can view own profile" ON public.admins
  FOR SELECT
  USING (auth.uid()::text = id::text);

CREATE POLICY "Super admins can view all admins" ON public.admins
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
      AND role = 'super_admin'
    )
  );

CREATE POLICY "Prevent direct insert on admins" ON public.admins
  FOR INSERT
  WITH CHECK (false);

CREATE POLICY "Prevent direct update on admins" ON public.admins
  FOR UPDATE
  USING (false);

CREATE POLICY "Prevent direct delete on admins" ON public.admins
  FOR DELETE
  USING (false);

-- RLS Policies for Licenses Table
CREATE POLICY "Admins can view all licenses" ON public.licenses
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

CREATE POLICY "Admins can create licenses" ON public.licenses
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

CREATE POLICY "Admins can update licenses" ON public.licenses
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

CREATE POLICY "Admins can delete licenses" ON public.licenses
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

-- RLS Policies for License Logs
CREATE POLICY "Admins can view logs" ON public.license_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

CREATE POLICY "Admins can create logs" ON public.license_logs
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

-- RLS Policies for License Devices
CREATE POLICY "Admins can view devices" ON public.license_devices
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

CREATE POLICY "System can insert devices" ON public.license_devices
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can delete devices" ON public.license_devices
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.admins
      WHERE id = auth.uid()::uuid
    )
  );

-- Public policy untuk verify license (digunakan oleh extension)
CREATE POLICY "Public can verify licenses" ON public.licenses
  FOR SELECT
  USING (true);
