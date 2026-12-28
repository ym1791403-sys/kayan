# Security Policy

## Reporting a vulnerability
Do NOT open a public issue. Contact the site owner privately.

## Rules for this repository
- Never commit passwords, service-account JSON files, or `.env` files (see `.gitignore`).
- The Firebase web config in `app.js` is a public client config by design.
  Real protection = `database.rules.json` + Firebase Authentication + App Check.
- The admin password lives only in Firebase Authentication, never in code.
- Granting the optional `admin` custom claim uses `grant-admin-claim.mjs` from a trusted workstation only.

## Checklist after every deploy
1. `database.rules.json` is published in Realtime Database > Rules.
2. Authentication > Settings > User actions: "Enable create (sign-up)" is OFF.
3. API key restricted to the site domain (Google Cloud Console > Credentials).
4. Supabase `kayan-videos` buckets and Cloudinary unsigned preset are restricted by MIME type, size limit, and path.
5. `APPCHECK_SITE_KEY` is set in `app.js` and tested BEFORE enforcing App Check on Realtime Database.
6. Admin password is long and unique.
