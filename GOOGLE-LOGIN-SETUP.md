# Enable Google Login (one-time, ~5 minutes)

The app already has the **"Continue with Google"** button wired up. To make it work you
must enable Google as a provider — this requires two dashboards (Google + Supabase) that
only you can sign into. Follow these steps once.

---

## 1) Create Google OAuth credentials

1. Go to **https://console.cloud.google.com/** → create/select a project.
2. **APIs & Services → OAuth consent screen** → choose **External** → fill app name
   ("Menti"), your email → Save.
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
   - Application type: **Web application**
   - **Authorized redirect URI** — add exactly:
     ```
     https://knifsnlegyuuuiyuwavy.supabase.co/auth/v1/callback
     ```
4. Click Create. Copy the **Client ID** and **Client secret**.

---

## 2) Turn it on in Supabase

1. Go to **https://supabase.com/dashboard/project/knifsnlegyuuuiyuwavy**
2. **Authentication → Providers → Google** → toggle **Enabled**.
3. Paste the **Client ID** and **Client secret** from step 1 → **Save**.

---

## 3) Allow your app's URLs to return after login

In Supabase: **Authentication → URL Configuration → Redirect URLs**, add the addresses
you open the app from, e.g.:
```
http://localhost:8000
http://localhost:8000/
```
(and later your real HTTPS address when you publish, e.g. `https://yourname.netlify.app`).

---

## Done
Reload Menti → **Profile → Cloud Sync → Continue with Google** now signs you in and
syncs your habits. Email sign-up/sign-in already works without any of this.

> Note: Google sign-in needs the app served over **http://localhost** or **https://** —
> it does not work from a `file://` path. The included `START-MENTI.bat` serves it correctly.
