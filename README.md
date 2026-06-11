# JudgeMe ⚖️

An AI-powered argument settler. Two people each submit their side of a dispute, an AI judge hears both and delivers an official verdict with reasoning, scores, and a shareable verdict card. Built with React Native (Expo) + Node.js + Supabase + Claude.

---

## Project layout

```
judgeme/
├── app/            Expo Router screens (onboarding, auth, tabs, new-case flow)
├── components/     Reusable UI (VSArena, VoiceInput, VerdictCard, charts, rows)
├── lib/            Supabase client, backend API helper, RevenueCat, case draft store
├── constants/      Design system (colors, type, radii) — red = Side A, blue = Side B
├── backend/        Node.js + Express API (the only thing holding the Claude key)
└── supabase/       schema.sql — run once in the Supabase SQL editor
```

---

## Setup — step by step

### 1. Supabase (database + auth)
1. Create a project at https://supabase.com (free tier is fine).
2. Open **SQL Editor**, paste the entire contents of `supabase/schema.sql`, click **Run**.
3. In **Authentication → Providers**, enable **Email** and (optionally) **Google**.
   - For Google: create OAuth credentials in Google Cloud Console and paste the client ID/secret into Supabase. Add `judgeme://` as a redirect URL.
4. In **Project Settings → API**, copy:
   - the **Project URL**
   - the **anon public** key (goes in the app)
   - the **service_role** key (goes in the backend ONLY — never in the app)

### 2. Anthropic (the AI judge)
1. Create an API key at https://console.anthropic.com.
2. The backend uses model `claude-fable-5` (see `backend/services/judge.js`).

### 3. Backend — deploy on Railway
1. Push the `backend/` folder to a GitHub repo (or use the whole repo and set the root directory to `backend/` in Railway).
2. Go to https://railway.app → **New Project → Deploy from GitHub repo**.
3. In the service's **Variables** tab, add:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ANTHROPIC_API_KEY`
   - `OPENAI_API_KEY` (optional — enables voice-to-text via Whisper)
4. Railway auto-detects Node and runs `npm start`. When it's live, open
   **Settings → Networking → Generate Domain** and copy your URL, e.g.
   `https://judgeme-api.up.railway.app`. Visiting it should show `{"ok":true}`.

### 4. Mobile app
1. Install dependencies: `cd judgeme && npm install`.
2. Open `app.json` and fill in the `extra` block:
   - `supabaseUrl`, `supabaseAnonKey`
   - `apiUrl` → your Railway URL from step 3
   - RevenueCat and AdMob keys (steps 5–6)
3. Because the app uses AdMob and RevenueCat (native modules), it needs a
   **development build**, not Expo Go:
   ```
   npx expo prebuild
   npx expo run:ios      # or: npx expo run:android
   ```
   For store builds, use EAS: `npx eas build --platform all`.

### 5. RevenueCat ($4.99 Remove Ads)
1. Create the app at https://www.revenuecat.com.
2. In App Store Connect / Google Play Console, create a **non-consumable**
   in-app purchase priced at $4.99 (e.g. product id `judgeme_ad_free`).
3. In RevenueCat: create an **entitlement** named `ad_free`, attach the
   product to it, and put it in the default **offering**.
4. Copy the iOS and Android **public API keys** into `app.json` → `extra`.

### 6. Google AdMob (banner ads)
1. Create the app at https://admob.google.com.
2. Create one **banner** ad unit per platform.
3. Put the **App IDs** into the `react-native-google-mobile-ads` plugin block
   in `app.json`, and the **banner unit IDs** into `extra`.
4. During development the app automatically uses Google's test ads.

---

## Environment variable checklist

| Variable | Where it goes | Where to get it |
|---|---|---|
| `SUPABASE_URL` | Railway (backend) **and** `app.json` extra | Supabase → Project Settings → API |
| `SUPABASE_ANON_KEY` | `app.json` extra (app only) | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Railway (backend ONLY) | Supabase → Project Settings → API |
| `ANTHROPIC_API_KEY` | Railway (backend ONLY) | console.anthropic.com |
| `OPENAI_API_KEY` (optional) | Railway (backend ONLY) | platform.openai.com — enables voice input |
| `apiUrl` | `app.json` extra | Your Railway domain |
| `revenueCatApiKeyIos` / `revenueCatApiKeyAndroid` | `app.json` extra | RevenueCat → API keys |
| AdMob **App IDs** (iOS + Android) | `app.json` plugin block | AdMob → App settings |
| `admobBannerIdIos` / `admobBannerIdAndroid` | `app.json` extra | AdMob → Ad units |

**Golden rule:** the Claude key and the Supabase service-role key live only on
the backend. The mobile app never sees them.

---

## How the core flow works

1. **Step 1 (red):** user types or speaks their side (max 1000 chars) + picks a category.
2. **Step 2 (blue):** user enters the other person's side.
3. **Loading:** the app POSTs both sides to `POST /api/cases`. The backend
   sends them to Claude with the JudgeMe system prompt and parses the JSON verdict.
4. A database trigger assigns the user's personal case number (#1, #2, #3…).
5. **Verdict screen:** winner pill, reasoning, red/blue bullet points, score bars,
   and a shareable PNG card (captured with react-native-view-shot).
6. **Leaderboard:** SQL views compute win rate (ties = 0.5 wins, minimum 3 cases).
7. **Monetization:** AdMob banners on Home + Verdict; the $4.99 RevenueCat
   purchase flips `is_ad_free` and hides them permanently.
