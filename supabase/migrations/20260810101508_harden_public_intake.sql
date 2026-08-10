alter table public.enquiries
  add constraint enquiries_details_size
  check (pg_column_size(details) <= 32768);

alter table public.bookings
  add constraint bookings_details_size
  check (pg_column_size(details) <= 32768);

drop policy "public can submit pending bookings" on public.bookings;

create policy "public can submit pending bookings"
on public.bookings
for insert
to anon, authenticated
with check (
  status = 'pending'
  and char_length(customer) between 2 and 120
  and char_length(phone) between 7 and 32
  and booking_date >= current_date
);
