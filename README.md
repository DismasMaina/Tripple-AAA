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
- Browser-based support chatbot with guided answers
- Supabase-backed public application and garage-booking intake
- Local demo persistence and CSV export
- PWA manifest and service worker
- SEO files, security headers, and Vercel configuration
- Draft privacy and website terms

## Demo behavior

Public application and booking forms are written to RLS-protected Supabase tables and mirrored to browser `localStorage` for the interactive demo. The dashboard reads only browser-local demo records; it is not authenticated and must not be treated as production-ready access control.

## Production checklist

1. Verify business phone, email, address, domain, policies, and testimonials.
2. Add staff authentication and authorization for remote submissions.
3. Connect email/WhatsApp/SMS notifications.
4. Connect M-Pesa Daraja through a server-side or Edge Function integration.
5. Replace demo statistics and catalogue images with verified data.
6. Have Kenyan counsel approve the legal drafts.
