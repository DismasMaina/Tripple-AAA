# Tripple AAA

Premium multi-page vehicle-leasing and fleet-operations website for Kenya.

## Run locally

Open `index.html` directly or run:

```powershell
npm run dev
```

## Included

- Premium marketing homepage
- Driver application journey
- Filterable vehicle catalogue
- Car-owner onboarding
- Garage booking journey
- Fleet-management product page
- Interactive operations dashboard at `admin.html`
- Local demo persistence and CSV export
- Supabase CLI project, RLS migration, storage policies, and seed data
- PWA manifest and service worker
- SEO files, security headers, Vercel and Netlify configuration
- Draft privacy and website terms

## Demo behavior

Customer submissions are stored in browser `localStorage` and appear in `admin.html`. This allows all workflows to be tested without external accounts. The dashboard is not authenticated in demo mode and must not be treated as production-ready access control.

## Production checklist

1. Verify business phone, email, address, domain, policies, and testimonials.
2. Connect a Supabase project and replace the local adapter in `js/data.js`.
3. Add staff authentication and set roles in Supabase `app_metadata`.
4. Connect email/WhatsApp/SMS notifications.
5. Connect M-Pesa Daraja through a server-side or Edge Function integration.
6. Replace demo statistics and catalogue images with verified data.
7. Have Kenyan counsel approve the legal drafts.
