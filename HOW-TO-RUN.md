# How to Run Menti

## ▶️ Easiest way (1 click)

**Double-click `START-MENTI.bat`** in this folder.

It will:
1. Start a local web server (a small black window appears — keep it open).
2. Open Menti in a clean, phone-sized app window.

When you're done, press any key in the black window to stop the app.

> The black "server" window must stay open while you use Menti. Closing it stops the app.

---

## 🛠️ Manual way (if the .bat doesn't work)

Open PowerShell or Command Prompt in this folder and run:

```
npx http-server -p 8000
```

Then open a browser to: **http://localhost:8000**

(You need Node.js installed — it provides `npx`. If you don't have it, install from https://nodejs.org.)

---

## 📱 Run it on your PHONE (same Wi-Fi)

You can use Menti on your phone while your PC runs the server.

1. Make sure your **phone and PC are on the same Wi-Fi**.
2. On your PC, **double-click `START-MENTI-MOBILE.bat`**.
   - It shows an address like `http://192.168.1.6:8000`.
   - The **first time**, Windows may pop up a firewall prompt — click **"Allow access"** so your phone can connect.
3. On your **phone's browser**, type that exact address.
4. Menti opens — works with touch, same as on the PC.

> Keep the black window open on your PC while using the phone.
> Your phone's data is saved on the phone; the PC's data stays on the PC.

**Note:** Over Wi-Fi (plain `http://`), the *offline mode* and *push notifications* are turned off by the phone's browser for security — but the app itself runs with **no errors**. To get an **installable app with notifications & offline**, see below.

### Want a real installable mobile app (with its own icon)?
That needs the app served over **HTTPS**. The easiest free way:
- Upload this folder to a free host like **Netlify Drop** (netlify.com/drop) or **GitHub Pages**.
- Open the resulting `https://...` link on your phone → tap **"Add to Home Screen"**.
- Now it installs like a normal app, with offline support and notifications.

*(Just ask me and I can walk you through publishing it to a free HTTPS host, or packaging it as an Android APK with Capacitor.)*

---

## ☁️ Cloud Sync & Login (Supabase)

Menti can sync your habits to the cloud so they appear on **all your devices** (PC + phone).

**How to use it:**
1. Open Menti → go to **Profile** tab → **Cloud Sync**.
2. Enter an email + password (6+ chars) → tap **Create Account**.
3. **Check your email** and click the confirmation link (required once).
4. Come back and tap **Sign In**.
5. From now on, your habits sync automatically. Sign in with the same account on your phone to see the same data.

**Good to know:**
- Without signing in, the app still works fully — your data just stays on that one device (offline mode).
- Each account's data is private (protected by row-level security on the server).
- Local passwords are never uploaded; cloud login is handled securely by Supabase.

> Backend project: Supabase "Menti" (`knifsnlegyuuuiyuwavy`). Data lives in the `menti_state` table, one private row per user.

---

## 📁 What's in this folder

| Item | What it is |
|------|------------|
| `index.html` | The app's main page (entry point) |
| `manifest.json` | App info for "install as app" (PWA) |
| `sw.js` | Service worker — makes the app work offline |
| `START-MENTI.bat` | ⭐ Double-click to run on this PC |
| `START-MENTI-MOBILE.bat` | 📱 Double-click to open on your phone (same Wi-Fi) |
| `src/js/` | App logic (habits, points, companions, notifications) |
| `src/js/cloud.js` | Supabase login + cloud sync (optional) |
| `src/styles/` | All the visual styling & themes |
| `src/assets/` | Logo / images |
| `README.md` | Full project overview & Play Store guide |
| `PRIVACY_POLICY.md`, `TERMS_OF_SERVICE.md` | Legal docs (needed to publish) |

---

## ✅ Features in the app

- **Onboarding** — enter your name, pick a style
- **Companions** — adult professional characters that give advice
- **Daily & Weekly habits** — tap a card to mark it done
- **Today's Focus + Quick-Ace** — fast way to complete a habit
- **Weekly Progress Ribbon** — see your last 7 days at a glance
- **Analytics** — points, level, badges, per-habit stats
- **Menti VIP** — unlimited habits, premium themes, streak insurance, data export
- **Reminders** — habit notifications + milestone/achievement alerts
- **Profile** — account settings, secure password

---

## ❓ Troubleshooting

- **Port already in use?** Run `npx http-server -p 3000` and open `http://localhost:3000`.
- **Page looks old / didn't update?** Close the app window and run `START-MENTI.bat` again (it loads a fresh copy).
- **Nothing opens?** Make sure Node.js is installed, then use the manual way above.

---

*Menti v2.0 — runs fully on your computer. Your data stays private on your device.*
