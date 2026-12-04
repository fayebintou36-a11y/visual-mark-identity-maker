create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Public sign-up is disabled: every account is created by the owner, so it becomes a GIE manager.
create or replace function public.handle_new_admin()
returns trigger language plpgsql security definer set search_path = public
as $$ begin insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing; return new; end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.handle_new_admin();

create sequence public.registration_seq start 1;

create table public.driver_registrations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('GIE-' || to_char(now(),'YYYY') || '-' || lpad(nextval('public.registration_seq')::text, 6, '0')),
  last_name text not null,
  first_name text not null,
  phone text not null,
  plate text not null,
  consent boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index driver_registrations_created_idx on public.driver_registrations (created_at desc);
grant select, update, delete on public.driver_registrations to authenticated;
grant all on public.driver_registrations to service_role;
grant usage on sequence public.registration_seq to service_role;
alter table public.driver_registrations enable row level security;
create policy "Admins read" on public.driver_registrations for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update" on public.driver_registrations for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete" on public.driver_registrations for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.registration_audit (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null,
  reference text not null,
  action text not null,
  actor_id uuid,
  actor_email text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
create index registration_audit_created_idx on public.registration_audit (created_at desc);
grant select on public.registration_audit to authenticated;
grant all on public.registration_audit to service_role;
alter table public.registration_audit enable row level security;
create policy "Admins read audit" on public.registration_audit for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.audit_registration()
returns trigger language plpgsql security definer set search_path = public
as $$
declare v_email text;
begin
  select email into v_email from auth.users where id = auth.uid();
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    insert into public.registration_audit (registration_id, reference, action, actor_id, actor_email, before_data, after_data)
    values (old.id, old.reference, 'modification', auth.uid(), v_email, to_jsonb(old), to_jsonb(new));
    return new;
  else
    insert into public.registration_audit (registration_id, reference, action, actor_id, actor_email, before_data)
    values (old.id, old.reference, 'suppression', auth.uid(), v_email, to_jsonb(old));
    return old;
  end if;
end $$;
create trigger driver_registrations_audit_upd before update on public.driver_registrations for each row execute function public.audit_registration();
create trigger driver_registrations_audit_del after delete on public.driver_registrations for each row execute function public.audit_registration();