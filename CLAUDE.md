# carex-provider-app

CareX **provider PWA** (caregivers). Talks only to `carex-backend` (`/v1/provider`, `/v1/auth`). Native app (React Native/Flutter) comes later — keep logic portable. Plan: `../carex/docs/PLAN.md` (§3, §6).

## Stack
React 19 + TypeScript, Vite 8, `vite-plugin-pwa` (manifest + service worker), React Router 7, plain CSS (tokens in `src/styles.css`). PWA only, no native. Docker (nginx static) later.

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
Built (mock, no backend yet): OTP login, 3-step onboarding, review status, home/online toggle, offer with countdown, job with start-OTP, earnings, profile. Mock state in `src/lib/store.ts`; `TODO backend` comments mark API swaps. `DEV:` buttons (simulate approval / incoming request) only show in dev.
Run: `npm install && npm run dev` (port 5174). Check: `npm run build`.
