-- Tripple AAA initial operations schema
-- Generated with Supabase CLI 2.110.0.

create extension if not exists pgcrypto;

create type public.staff_role as enum ('admin', 'operations', 'garage', 'finance', 'viewer');
create type public.enquiry_type as enum ('driver', 'owner', 'contact');
create type public.workflow_status as enum ('new', 'reviewing', 'approved', 'rejected', 'closed');
create type public.vehicle_status as enum ('available', 'active', 'service', 'inactive');
create type public.payment_status as enum ('pending', 'paid', 'overdue', 'reversed');
create type public.service_status as enum ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled');

create table public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.staff_role not null default 'viewer',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  type public.enquiry_type not null,
  status public.workflow_status not null default 'new',
  full_name text not null,
  phone text not null,
  email text,
  location text,
  details jsonb not null default '{}'::jsonb,
  assigned_to uuid references public.staff_profiles(user_id) on delete set null,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiries_phone_length check (char_length(phone) between 9 and 30)
);

create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  enquiry_id uuid references public.enquiries(id) on delete set null,
  full_name text not null,
  phone text not null,
  email text,
  licence_number text unique,
  psv_status text,
  compliance_status public.workflow_status not null default 'reviewing',
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  registration text not null unique,
  make text not null,
  model text not null,
  year smallint not null check (year between 2000 and 2100),
  category text,
  fuel_type text,
  transmission text,
  platform_eligibility text[] not null default '{}',
  daily_rate numeric(12,2) not null default 1500 check (daily_rate >= 0),
  status public.vehicle_status not null default 'inactive',
  owner_name text,
  owner_phone text,
  image_path text,
  service_due_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vehicle_assignments (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  driver_id uuid not null references public.drivers(id) on delete restrict,
  started_on date not null default current_date,
  ended_on date,
  daily_rate numeric(12,2) not null default 1500 check (daily_rate >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint assignment_date_order check (ended_on is null or ended_on >= started_on)
);

create unique index one_active_assignment_per_vehicle
  on public.vehicle_assignments(vehicle_id) where active;
create unique index one_active_vehicle_per_driver
  on public.vehicle_assignments(driver_id) where active;

create table public.lease_payments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  assignment_id uuid references public.vehicle_assignments(id) on delete set null,
  driver_id uuid not null references public.drivers(id) on delete restrict,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  amount numeric(12,2) not null default 1500 check (amount > 0),
  payment_for date not null,
  paid_at timestamptz,
  method text,
  external_reference text,
  provider_receipt text,
  status public.payment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(driver_id, vehicle_id, payment_for)
);

create table public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  vehicle_registration text not null,
  vehicle_description text,
  service_type text not null,
  preferred_date date not null,
  notes text,
  status public.service_status not null default 'pending',
  assigned_to uuid references public.staff_profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.maintenance_jobs (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  booking_id uuid references public.service_bookings(id) on delete set null,
  job_type text not null,
  description text,
  scheduled_for date not null,
  started_at timestamptz,
  completed_at timestamptz,
  status public.service_status not null default 'confirmed',
  estimated_cost numeric(12,2) not null default 0 check (estimated_cost >= 0),
  final_cost numeric(12,2) check (final_cost is null or final_cost >= 0),
  assigned_to uuid references public.staff_profiles(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index enquiries_type_status_idx on public.enquiries(type, status);
create index enquiries_submitted_at_idx on public.enquiries(submitted_at desc);
create index drivers_user_id_idx on public.drivers(user_id);
create index vehicles_status_idx on public.vehicles(status);
create index lease_payments_driver_date_idx on public.lease_payments(driver_id, payment_for desc);
create index lease_payments_status_date_idx on public.lease_payments(status, payment_for desc);
create index service_bookings_status_date_idx on public.service_bookings(status, preferred_date);
create index maintenance_vehicle_status_idx on public.maintenance_jobs(vehicle_id, status);
create index audit_events_entity_idx on public.audit_events(entity_type, entity_id, created_at desc);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger staff_profiles_updated_at before update on public.staff_profiles
for each row execute function public.set_updated_at();
create trigger enquiries_updated_at before update on public.enquiries
for each row execute function public.set_updated_at();
create trigger drivers_updated_at before update on public.drivers
for each row execute function public.set_updated_at();
create trigger vehicles_updated_at before update on public.vehicles
for each row execute function public.set_updated_at();
create trigger lease_payments_updated_at before update on public.lease_payments
for each row execute function public.set_updated_at();
create trigger service_bookings_updated_at before update on public.service_bookings
for each row execute function public.set_updated_at();
create trigger maintenance_jobs_updated_at before update on public.maintenance_jobs
for each row execute function public.set_updated_at();

alter table public.staff_profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.drivers enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_assignments enable row level security;
alter table public.lease_payments enable row level security;
alter table public.service_bookings enable row level security;
alter table public.maintenance_jobs enable row level security;
alter table public.audit_events enable row level security;

-- New public enquiries may be submitted but never read back anonymously.
create policy "anon can submit enquiries"
on public.enquiries for insert to anon
with check (status = 'new' and assigned_to is null);

create policy "anon can submit service bookings"
on public.service_bookings for insert to anon
with check (status = 'pending' and assigned_to is null);

-- Only available vehicles are exposed in the public catalogue.
create policy "public can view available vehicles"
on public.vehicles for select to anon
using (status = 'available');

-- Staff authorization uses immutable app_metadata, never user_metadata.
create policy "staff can view profiles"
on public.staff_profiles for select to authenticated
using (
  (select auth.uid()) = user_id
  or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

create policy "admins manage staff profiles"
on public.staff_profiles for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "operations manage enquiries"
on public.enquiries for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations'));

create policy "operations manage drivers"
on public.drivers for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations'));

create policy "staff view vehicles"
on public.vehicles for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage', 'finance', 'viewer'));

create policy "operations manage vehicles"
on public.vehicles for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage'));

create policy "operations manage assignments"
on public.vehicle_assignments for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations'));

create policy "finance manage payments"
on public.lease_payments for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'finance'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'finance'));

create policy "garage manage bookings"
on public.service_bookings for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage'));

create policy "garage manage maintenance"
on public.maintenance_jobs for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations', 'garage'));

create policy "admins view audit events"
on public.audit_events for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant insert on public.enquiries to anon;
grant insert on public.service_bookings to anon;
grant select on public.vehicles to anon;
grant select, insert, update, delete on public.staff_profiles, public.enquiries, public.drivers,
  public.vehicles, public.vehicle_assignments, public.lease_payments, public.service_bookings,
  public.maintenance_jobs, public.audit_events to authenticated;

-- Private applicant and vehicle document storage.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vehicle-documents',
  'vehicle-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "users upload own application documents"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'vehicle-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "users read own application documents"
on storage.objects for select to authenticated
using (
  bucket_id = 'vehicle-documents'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'operations')
  )
);

create policy "users update own application documents"
on storage.objects for update to authenticated
using (
  bucket_id = 'vehicle-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'vehicle-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "users delete own application documents"
on storage.objects for delete to authenticated
using (
  bucket_id = 'vehicle-documents'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
);
