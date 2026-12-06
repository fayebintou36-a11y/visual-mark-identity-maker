CREATE OR REPLACE FUNCTION public.submit_registration(_last_name text, _first_name text, _phone text, _plate text, _vehicle_color text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _ref text;
BEGIN
  PERFORM pg_advisory_xact_lock(80080);
  IF clock_timestamp() >= TIMESTAMPTZ '2026-12-06 23:59:00+00' THEN
    RAISE EXCEPTION 'registration_deadline_reached' USING ERRCODE = 'P0006';
  END IF;
  IF (SELECT count(*) FROM public.driver_registrations) >= 80 THEN
    RAISE EXCEPTION 'registrations_closed' USING ERRCODE = 'P0080';
  END IF;
  IF length(trim(_last_name)) NOT BETWEEN 2 AND 60 OR length(trim(_first_name)) NOT BETWEEN 2 AND 60
     OR _phone !~ '^[37][0-9]{8}$' OR _plate !~ '^[A-Z0-9 -]{4,15}$'
     OR length(trim(_vehicle_color)) NOT BETWEEN 2 AND 30 THEN
    RAISE EXCEPTION 'invalid_input' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.driver_registrations(last_name, first_name, phone, plate, vehicle_color, consent)
  VALUES (trim(_last_name), trim(_first_name), _phone, _plate, trim(_vehicle_color), true)
  RETURNING reference INTO _ref;
  RETURN _ref;
END $$;
REVOKE EXECUTE ON FUNCTION public.submit_registration(text,text,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_registration(text,text,text,text,text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.registrations_open()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CURRENT_TIMESTAMP < TIMESTAMPTZ '2026-12-06 23:59:00+00'
    AND (SELECT count(*) FROM public.driver_registrations) < 80
$$;
REVOKE EXECUTE ON FUNCTION public.registrations_open() FROM public;
GRANT EXECUTE ON FUNCTION public.registrations_open() TO anon, authenticated, service_role;