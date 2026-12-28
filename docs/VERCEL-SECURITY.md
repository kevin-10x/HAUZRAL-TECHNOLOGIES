# Secure Vercel deployment

This release removes the obsolete SQL/contact/client/admin/OAuth routes from the public Express entrypoint. They return HTTP 410 for every request; the current workspace uses Firebase Authentication and Firestore rules instead. `/api/health`, public GitHub metadata, and the bounded, provider-free FAQ remain available. Unknown API routes return JSON 404.

Public visitors can prepare an editable WhatsApp enquiry. Sending it is voluntary. Anonymous visitors do not write to Firestore. Verified users can save only an enquiry with their own verified email when the Firebase integration is explicitly enabled.

## Firebase activation checklist

The production build defaults to no live Firebase connections. Set `VITE_ENABLE_FIREBASE=true` only after the named database's reviewed Firestore rules are published, the Firebase web API key is confirmed restricted to the necessary Firebase APIs (not a generative AI key), authorized domains are reviewed, and authenticated owner/admin and denied cross-user flows are tested. `VITE_FIREBASE_PUBLIC_CONFIG` can supply a browser-public SDK configuration JSON; do not put service credentials, server tokens, or private keys in Vite variables. Never enable payment-backed AI via a public request; the FAQ does not use external AI.

## Verification

Run `npm ci`, `npm test`, `npm run check`, and `npm run build`. The secure default app must serve marketing pages and the quote drafts; access to old client records through the retired endpoints must fail closed. Verify the expected `/hauzral-build.txt` revision in Vercel. Check the actual public deployment, not only a green build status. Healthcare and logistics are read-only service previews, not live clinical or fleet systems.
