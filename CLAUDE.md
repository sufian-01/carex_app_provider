# carex-provider-app

CareX **provider PWA** (caregivers). Talks only to `carex-backend` (`/v1/provider`, `/v1/auth`). Native app (React Native/Flutter) comes later — keep logic portable. Plan: `../carex/docs/PLAN.md` (§3, §6).

## Stack
React 19 + TypeScript, Vite 8, `vite-plugin-pwa` (installable PWA), React Router 7, plain CSS. Tiny stores in `src/lib`, `useQuery` with polling. Talks to `carex-backend` via `src/lib/api.ts`.

## Flow to build
1. OTP login.
2. **Onboarding wizard**: profile → services & rates → experience → documents (govt ID, address proof, photo, certificates; upload to backend, private) → read & accept CareX provider policy → submit for review.
3. **Review status** screen: `submitted / under_review / needs_info / rejected / approved` (show admin notes, allow re-upload on needs_info).
4. Only when `approved`: Home with **online toggle**, send location while online, receive offers.
5. **Incoming offer** full-screen: service, distance, price, countdown → Accept/Reject (first accept wins; handle "already taken").
6. Job: navigate, call customer, **enter start OTP**, complete, earnings/wallet/payouts, ratings.

## Rules
- Provider cannot go online or see offers unless backend says `approved`; enforce server-side, mirror in UI.
- Never show customer phone/address until offer accepted.
- PWA limits: background geolocation unreliable, iOS push needs home-screen install → target Android first; note gaps for native app.
- Large touch targets, low-end Android, Hindi + English, minimal data (docs: compress images client-side before upload).
- Sensitive docs: upload only via backend signed URLs; never cache them in SW.
- Same design tokens as landing (obsidian, `#0ea5e9`, Inter/Manrope).
- API client typed from backend OpenAPI. No business logic client-side.

## Structure (target)
`src/{app,pages,features/{auth,onboarding,review-status,offers,jobs,earnings,profile},components,lib/api,i18n}`

## Commands
`npm run dev` · `npm run build` · `npm run lint` · `docker compose up`

## Status
Production-ready phase 1, wired to the real backend (no mocks): OTP login (phone/email), onboarding wizard (photo, details, per-service rates, ID + address proof upload with client-side image compression, policy), review status polling (needs_info/rejected shows admin note and lets provider fix and resubmit), online toggle with geolocation + 45s location heartbeat + screen wake lock, offers polled every 4s shown as full-screen sheet with countdown, accept/decline, job screen (navigate, call, start with customer code, complete, cancel), earnings wallet (negative = owes CareX for cash jobs), rate editing.
Env: `VITE_API_URL` (e.g. https://api.carexhelper.com), `VITE_LANDING_URL` (https://carexhelper.com). Deploy on Vercel (`vercel.json` included), domain below. Domain: partner.carexhelper.com.
Run: `npm install && npm run dev` (port 5174; needs backend on :8000). Check: `npm run build`.
Limits: PWA cannot track location or receive offers when the app is closed (needs Web Push next, native app later).
