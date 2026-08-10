insert into public.vehicles
  (registration, make, model, year, category, fuel_type, transmission, platform_eligibility, daily_rate, status, service_due_on)
values
  ('KDA 482F', 'Toyota', 'Axio', 2018, 'Sedan', 'Petrol', 'Automatic', array['Uber','Bolt'], 1500, 'available', '2026-08-09'),
  ('KDB 217A', 'Toyota', 'Fielder', 2019, 'Wagon', 'Hybrid', 'Automatic', array['Uber','Bolt','Little'], 1500, 'active', '2026-08-14'),
  ('KDC 905M', 'Nissan', 'Note', 2020, 'Hatchback', 'Petrol', 'Automatic', array['Uber','Bolt'], 1500, 'available', '2026-09-02'),
  ('KDD 318Q', 'Toyota', 'Sienta', 2018, '7-seater', 'Hybrid', 'Automatic', array['UberXL','Bolt XL'], 1500, 'service', '2026-07-30'),
  ('KDE 774T', 'Mazda', 'Demio', 2019, 'Hatchback', 'Petrol', 'Automatic', array['Uber','Bolt'], 1500, 'active', '2026-08-21'),
  ('KDF 109K', 'Toyota', 'Passo', 2020, 'Hatchback', 'Petrol', 'Automatic', array['Uber','Bolt','Little'], 1500, 'available', '2026-09-12')
on conflict (registration) do nothing;
