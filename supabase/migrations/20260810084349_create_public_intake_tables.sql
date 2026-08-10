create table public.enquiries (
  id bigint generated always as identity primary key,
  reference text not null unique,
  type text not null,
  name text not null,
  phone text not null,
  email text,
  status text not null default 'new',
  details jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint enquiries_reference_format check (reference ~ '^[A-Z]{3,4}-[0-9]{7,}$'),
  constraint enquiries_type_allowed check (type in ('driver', 'owner')),
  constraint enquiries_status_allowed check (status = 'new'),
  constraint enquiries_name_length check (char_length(name) between 2 and 120),
  constraint enquiries_phone_length check (char_length(phone) between 7 and 32),
  constraint enquiries_email_length check (email is null or char_length(email) <= 254),
  constraint enquiries_details_object check (jsonb_typeof(details) = 'object')
);

create table public.bookings (
  id bigint generated always as identity primary key,
  reference text not null unique,
  customer text not null,
  phone text not null,
  vehicle_registration text not null,
  service text not null,
  booking_date date not null,
  status text not null default 'pending',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint bookings_reference_format check (reference ~ '^[A-Z]{3,4}-[0-9]{7,}$'),
  constraint bookings_status_allowed check (status = 'pending'),
  constraint bookings_customer_length check (char_length(customer) between 2 and 120),
  constraint bookings_phone_length check (char_length(phone) between 7 and 32),
  constraint bookings_registration_length check (char_length(vehicle_registration) between 2 and 32),
  constraint bookings_service_length check (char_length(service) between 2 and 120),
  constraint bookings_details_object check (jsonb_typeof(details) = 'object')
);

create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_type_status_idx on public.enquiries (type, status);
create index bookings_created_at_idx on public.bookings (created_at desc);
create index bookings_date_status_idx on public.bookings (booking_date, status);

alter table public.enquiries enable row level security;
alter table public.bookings enable row level security;

revoke all on table public.enquiries from anon, authenticated;
revoke all on table public.bookings from anon, authenticated;
grant insert on table public.enquiries to anon, authenticated;
grant insert on table public.bookings to anon, authenticated;
grant all on table public.enquiries to service_role;
grant all on table public.bookings to service_role;

grant usage, select on sequence public.enquiries_id_seq to anon, authenticated, service_role;
grant usage, select on sequence public.bookings_id_seq to anon, authenticated, service_role;

create policy "public can submit new enquiries"
on public.enquiries
for insert
to anon, authenticated
with check (
  status = 'new'
  and type in ('driver', 'owner')
  and char_length(name) between 2 and 120
  and char_length(phone) between 7 and 32
);

create policy "public can submit pending bookings"
on public.bookings
for insert
to anon, authenticated
with check (
  status = 'pending'
  and char_length(customer) between 2 and 120
  and char_length(phone) between 7 and 32
);

comment on table public.enquiries is 'Public driver and vehicle-owner intake requests. Read access is server-side only.';
comment on table public.bookings is 'Public garage booking requests. Read access is server-side only.';
