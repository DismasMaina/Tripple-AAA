begin;

select plan(8);

set local role anon;

select lives_ok(
  $$insert into public.enquiries (reference, type, name, phone, status)
    values ('TST-10000001', 'contact', 'Test Contact', '+254700000001', 'new')$$,
  'anonymous visitors can submit a valid contact enquiry'
);

select throws_ok(
  $$insert into public.enquiries (reference, type, name, phone, status)
    values ('TST-10000002', 'invalid', 'Test Contact', '+254700000001', 'new')$$,
  '23514',
  null,
  'unsupported enquiry types are rejected'
);

select throws_ok(
  $$insert into public.enquiries (reference, type, name, phone, status)
    values ('TST-10000003', 'driver', 'Test Driver', '+254700000001', 'approved')$$,
  '23514',
  null,
  'public callers cannot set a privileged workflow status'
);

select throws_ok(
  $$select * from public.enquiries$$,
  '42501',
  null,
  'anonymous visitors cannot read enquiries'
);

select lives_ok(
  $$insert into public.bookings (reference, customer, phone, vehicle_registration, service, booking_date)
    values ('TST-10000004', 'Test Customer', '+254700000001', 'KZZ 001Z', 'Inspection', current_date)$$,
  'anonymous visitors can submit a valid current booking'
);

select throws_ok(
  $$insert into public.bookings (reference, customer, phone, vehicle_registration, service, booking_date)
    values ('TST-10000005', 'Test Customer', '+254700000001', 'KZZ 001Z', 'Inspection', current_date - 1)$$,
  '42501',
  null,
  'bookings in the past are rejected by RLS'
);

select throws_ok(
  $$select * from public.bookings$$,
  '42501',
  null,
  'anonymous visitors cannot read bookings'
);

select throws_ok(
  $$update public.enquiries set status = 'approved' where reference = 'TST-10000001'$$,
  '42501',
  null,
  'anonymous visitors cannot update enquiries'
);

select * from finish();
rollback;
