# Publishing Menti

Menti is a PWA (Progressive Web App). You publish it in two stages: **(A) host it on
HTTPS**, then **(B) wrap it for the Google Play Store**.

---

## A) Put it online (free HTTPS)

A real web address is required (Play needs HTTPS; local files won't work).

**Easiest — Netlify Drop (no account, drag & drop):**
1. Go to **https://app.netlify.com/drop**
2. Drag the **whole `Menti` folder** onto the page.
3. You get a live URL like `https://menti-xyz.netlify.app` — open it on any phone.

**Alternatives:** GitHub Pages, Cloudflare Pages, Vercel — all free.

After hosting, add that URL to Supabase → Authentication → URL Configuration → Redirect URLs
(so Google login keeps working).

---

## B) Put it on the Play Store (TWA)

Google Play wraps PWAs as a **Trusted Web Activity (TWA)**. The simplest tool is **PWABuilder**:

1. Go to **https://www.pwabuilder.com/**
2. Paste your HTTPS URL from step A → **Start**.
3. It scores the PWA (manifest, service worker, icons — all already set up here).
4. Click **Package for stores → Android → Generate**.
5. Download the **.aab** (Android App Bundle) + the signing key it creates. **Keep the key safe.**
6. In **Google Play Console** (one-time $25 developer account):
   - Create app → upload the **.aab**.
   - Fill store listing: name, description, screenshots, the 512×512 icon
     (`src/assets/icon-512.png`), and a feature graphic.
   - Add the **Privacy Policy** URL (host `PRIVACY_POLICY.md` content as a page).
   - Complete content rating & data-safety forms → submit for review.

> Digital Asset Links: PWABuilder gives you an `assetlinks.json` — host it at
> `https://yourdomain/.well-known/assetlinks.json` so the app opens full-screen (no browser bar).

---

## Already done for you
- ✅ Web App Manifest with name, colors, **maskable PNG icons** (192 & 512)
- ✅ Service worker (offline support) — required for installability
- ✅ Mobile-first responsive UI, theme-color, standalone display
- ✅ Privacy Policy & Terms files in this folder

## Still your call
- Real **payments**: the in-app checkout is a demo. For paid VIP on Play, integrate
  **Google Play Billing** (or Stripe for web) — tell me and I'll wire it.
- **Google login**: see `GOOGLE-LOGIN-SETUP.md` (5-minute dashboard setup).
