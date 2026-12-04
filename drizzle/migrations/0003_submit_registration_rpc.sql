CREATE OR REPLACE FUNCTION public.submit_registration(_last_name text, _first_name text, _phone text, _plate text, _vehicle_color text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _ref text;
BEGIN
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