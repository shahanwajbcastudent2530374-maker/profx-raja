# ProFx Raja — Trading Education & E-Commerce Platform

Production-ready Next.js (App Router) + Supabase + Razorpay + DRM Video platform for **ProFx Raja** (`@Profx_Raja` / `t.me/Profx_Raja`).

## Stack
- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, React Query, Zod
- **Backend & DB**: PostgreSQL via Supabase (Auth, Row Level Security on every table, Storage)
- **Payments**: Razorpay (UPI, Cards, Netbanking, Wallets, EMI) with server-side order creation, HMAC-SHA256 verification, and idempotent webhooks
- **Video DRM**: VdoCipher (Widevine/FairPlay) primary + Bunny Stream (signed token) fallback
- **Email & Community**: Resend transactional emails + Telegram Bot single-use invite links
- **Deployment**: Vercel + Cloudflare DNS/WAF in front

---

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase, Razorpay, DRM, and Resend keys.
3. **Database Migration & Seed**:
   In your Supabase Dashboard → **SQL Editor**, run:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/seed.sql`
   Promote your account to admin:
   ```sql
   update public.profiles set role = 'admin' where email = 'your-email@example.com';
   ```
4. **Run dev server & tests**:
   ```bash
   npm test
   npm run lint
   npm run dev
   ```

---

## Content Protection: What This Protects Against & What It Can't

No browser-based web solution is 100% immune to piracy. Here is an honest breakdown of our layered defense:

### What It Protects Against
- **Direct video URL leaks / `yt-dlp` / browser downloaders**: Raw `.mp4` files are never self-hosted. VdoCipher uses Widevine/FairPlay hardware-backed DRM encryption and short-lived server-signed playback tokens issued only after verifying ownership.
- **Account sharing**: Enforces a strict **max 2 active devices** per account (`user_sessions`), automatically evicting the oldest device on a 3rd login.
- **Casual screen capture & DevTools tampering**: Disables right-click, drag, text selection, `PrintScreen`/`Ctrl+P`/`Ctrl+S`/`F12` shortcuts, hides protected content in `@media print`, and blurs/pauses playback on tab switch, window blur, or DevTools detection.
- **Leak attribution**: Every video stream and protected PDF carries a moving **forensic watermark** (`Full Name • Email • Phone`) so any leaked recording can be traced back to the originating account and banned without refund.
- **Unauthorized API / webhook spoofing**: Razorpay signatures and webhooks are verified server-side with `crypto.timingSafeEqual`; all tables enforce PostgreSQL RLS.

### What Web Code Cannot Prevent Alone
- **External physical cameras** (e.g., filming a laptop screen with a smartphone) — mitigated by the moving forensic watermark + legal terms.
- **OS-level / hardware capture cards** on desktop or mobile browsers (browsers do not expose OS-level screen-recording block APIs like Android `FLAG_SECURE` to regular web pages).

### Mobile App Note (Future Phase)
For hardware-level screen-capture blocking on **Android** (`WindowManager.LayoutParams.FLAG_SECURE`) and **iOS** (`UIScreen.isCaptured` / secure view flags), wrap this web app in a lightweight **React Native / Capacitor / native WebView** shell in a future phase. The responsive mobile-first UI and `/learn/[courseSlug]/[lessonId]` routes are already structured to work seamlessly inside a WebView wrapper.

---

## Deployment Guide (Vercel + Cloudflare)

1. Push your code to GitHub and import the repository in **Vercel**.
2. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables**.
3. Configure **Razorpay Webhook**:
   - URL: `https://yourdomain.com/api/webhooks/razorpay`
   - Events: `payment.captured`, `payment.failed`, `refund.processed`
   - Secret: Match `RAZORPAY_WEBHOOK_SECRET`
4. Configure **Cron Job** (Vercel Cron or external scheduler) to hit `GET /api/cron/notifications` hourly with header `Authorization: Bearer <CRON_SECRET>` for 24h/1h mentorship reminders and abandoned-checkout recovery.
5. Put **Cloudflare** in front of your custom domain (`Proxied` DNS, SSL Full Strict, Bot Fight Mode, and rate-limiting rules on `/api/checkout/*` and `/api/auth/*`).
