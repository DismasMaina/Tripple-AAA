# Tripple A Fleet Limited

Public-facing fleet operations and garage support website aligned to the verified Instagram profile for Tripple A Fleet Limited.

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

1. Verify the launch-ready business phone, email, address, domain, policies, and testimonials before going live.
2. Replace the placeholder business contact details used across the site with the verified company contact channels.
3. Add staff authentication and authorization for remote submissions.
4. Connect email/WhatsApp/SMS notifications.
5. Connect M-Pesa Daraja through a server-side or Edge Function integration.
6. Replace demo statistics and catalogue images with verified operational data.
7. Have Kenyan counsel approve the legal drafts.
