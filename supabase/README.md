# Tripple AAA Supabase setup

This folder was initialized with Supabase CLI 2.110.0.

## Local verification

Docker Desktop is required for the local Supabase stack:

```powershell
npx supabase start
npx supabase db reset
npx supabase db advisors
```

The migration creates the fleet schema, explicit Data API grants, RLS policies, indexes, and the private `vehicle-documents` storage bucket.

The `mpesa-callback` and `notify-enquiry` Edge Functions are secure integration points. They reject requests without separately configured webhook tokens. The M-Pesa function expects pending payments to store the Daraja `CheckoutRequestID` in `external_reference` before Safaricom calls back.

## Production connection

1. Create a Supabase project.
2. Link it without committing secrets:

   ```powershell
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

3. Set staff roles in `auth.users.raw_app_meta_data.role`. Supported values are `admin`, `operations`, `garage`, `finance`, and `viewer`.
4. Add the project URL and publishable key to the deployment environment. Never expose a secret or `service_role` key in browser code.
5. Connect the frontend adapter in `js/data.js` to the Supabase client.
6. Configure Edge Function secrets from `functions/.env.example`. Do not commit the real values.

Public users can insert enquiries and garage bookings and read only vehicles marked `available`. They cannot read submitted enquiries. Staff access is controlled through immutable `app_metadata`, not user-editable metadata.
