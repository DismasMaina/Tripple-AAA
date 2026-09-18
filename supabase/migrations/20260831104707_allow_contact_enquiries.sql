-- General contact requests use the same append-only public intake path as
-- driver and owner applications. Reads remain unavailable to public roles.

alter table public.enquiries
  drop constraint enquiries_type_allowed,
  add constraint enquiries_type_allowed
    check (type in ('driver', 'owner', 'contact'));

drop policy "public can submit new enquiries" on public.enquiries;

create policy "public can submit new enquiries"
on public.enquiries
for insert
to anon, authenticated
with check (
  status = 'new'
  and type in ('driver', 'owner', 'contact')
  and char_length(name) between 2 and 120
  and char_length(phone) between 7 and 32
);
