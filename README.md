# Jawad Raza · Professional Portfolio

**Live portfolio:** https://jawad-raza-portfolio.vercel.app/

Responsive résumé website with project filtering, animated presentation, a downloadable résumé, and a private analytics dashboard. This public source snapshot is configured through environment variables; no production credentials or visitor records are included.

A responsive portfolio for a personal résumé, built with semantic HTML, modern CSS, JavaScript, and a Vercel Node.js serverless API. The public site is dependency-free; optional private analytics uses environment variables.

## Run
- `npm run build` renders the project, skills, and credentials records from `lib/profile.mjs` into semantic HTML in `public/`.
- `npm run dev` serves the built public files and project API locally on port 4173.
- `npm test` executes the serverless handler unit tests.
- Optional end-to-end smoke script `scripts/smoke.cjs` uses Playwright and a local Chromium installation (not bundled). Start the dev server first.

## Deploy on Vercel
To deploy your own instance, import this repository into Vercel and use the root of this directory, and select the Other framework preset. The provided `vercel.json` defines the build command (`npm run build`), output directory (`public`), and security headers. The `api/projects.mjs` serverless endpoint supports GET and HEAD and accepts an optional `category` query (all, ml, ai, web). Project filtering works even if the API is temporarily unavailable. Verify the project page, API, PDF and mobile layout after deployment. No paid add-ons are needed.

## Update your profile
Edit `lib/profile.mjs` for project, credential and skill records and `templates/index.html` for biography and experience. Update `public/resume.pdf` when your résumé changes. The public site intentionally excludes home address, phone number, private email, and student records.

## Version 2
Violet, coral and lavender light-first visual identity, animated AI illustration, staggered scroll reveals, progress indicator, and a motion-pause setting. The public site is fully usable without animation or analytics. Vercel Web Analytics on Hobby uses opt-in consent, respects browser privacy signals and redacts query strings. Version 3 replaces the original redirect with an independent owner-only admin dashboard. The public site does not collect raw IPs, machine names, precise geolocation or personal identities. Reports include aggregate visitors, page views, referrers, country, operating system, device category and browser; free plan includes 50,000 events per month and 30 days of viewable history. No paid features are enabled.

## Version 3: private admin dashboard
The public site is unchanged. /admin is now an independent server-rendered dashboard, not a redirect. Vercel Web Analytics remains opt-in, with its historical data available through the official Web Analytics API. The administrator functions fail closed until configured. No real credentials are included in source, public HTML, releases, or test fixtures.

In the existing Vercel project's Settings → Environment Variables add the following for Production (use Sensitive for secrets). Create a **new unique** long dashboard password, not a Gmail or Vercel password:
- ADMIN_EMAIL (your dashboard owner's email address)
- ADMIN_PASSWORD (at least 16 characters, enter privately)
- ADMIN_SESSION_SECRET (a newly generated random secret, at least 32 characters)
- VERCEL_ANALYTICS_TOKEN (a restricted-scope Vercel access token where supported; do not enable paid features)
- VERCEL_ANALYTICS_PROJECT (your Vercel project ID or name)
- VERCEL_ANALYTICS_TEAM (your Vercel team slug, if required)

Redeploy after configuring. For secure production deployment, add a Vercel Firewall rate-limit rule for POST requests to /admin and /api/admin if available on the existing plan; the function has only best-effort instance-local throttling. Session cookies are Secure, HttpOnly, SameSite=Strict; logging out clears that browser's cookie, and rotating ADMIN_SESSION_SECRET revokes all existing sessions. Admin reports do not expose credentials, raw IP addresses, identity or individual visits. Reports use only aggregate data, stay private, and show clear setup/error states. Data retention and availability depend on the Vercel plan. If API access is unavailable on Hobby, the existing account-authenticated Vercel analytics dashboard remains linked for the owner. No database or separate paid plan required.

## Version 3.2: dashboard reporting
Owner-only UTC date presets (today, 7, 14, 30 days) and inclusive custom start/end dates within the Hobby 30-day window, server-rendered SVG trend with page views and reported daily visitors, accessible daily data table, country/device/browser/OS/referrer/page breakdowns, selected-period CSV download, and a print-friendly PDF option through browser print. Refresh now or use the optional 60-second auto-refresh while the dashboard is visible; provider processing may delay new visits. Reports retain no raw visitor identities and show unavailable rather than fabricated counts. The API token and authentication remain server-side.
