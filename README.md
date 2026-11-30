# RESQ AI

Calm guidance. Clear action. When every moment matters.

RESQ AI is a multilingual (`EN` / `FR` / `AR` with full RTL), offline-first emergency companion and responder handoff web application built for `#BuildHybridAI 2026`. It combines deterministic, locally authored first-aid workflows with optional hybrid AI classification through **Firebase AI Logic** (`PREFER_ON_DEVICE` on-device inference with cloud fallback).

> [!IMPORTANT]
> RESQ AI is a decision-support and communication tool. It is **not** clinically certified or physician-approved, does not diagnose medical conditions, does not generate medical instructions with AI, and does not contact emergency services automatically. If immediate danger or life-threatening symptoms are present, call your local emergency number directly.

## Core Capabilities

- **Immediate Safety & Guided Pathways**:
  - Dedicated triage workflows for self-assessment (`My symptoms`), assisting someone nearby (`Help another person`), and direct incident selection (`Emergency help`).
  - Browser `popstate` back-navigation support without exposing incident, topic, location, or health information in URLs or browser history state.
- **Eight Locally Bundled, Source-Attributed Emergency Protocols**:
  - Covers `unresponsive`, `severe-bleeding`, `choking`, `burns`, `breathing-difficulty`, `chest-pain`, `allergic-reaction`, and `fainting`.
  - Every topic separates immediate safety/escalation, numbered sequential actions, critical danger signs, do-not-do warnings, stop/handover criteria, observation checklists, and visible source attribution (organization, document title, URL, and access date from AHA, IFRC GFARC, and NHS).
- **Editable Emergency Handoff & Dispatcher Read-Aloud View**:
  - Generates a structured summary from canonical observation IDs and user-entered facts, remaining synchronized when switching between English, French, and Arabic.
  - Includes a high-contrast dispatcher read-aloud view, clipboard copy, Web Share integration, manual location entry, and optional opt-in device GPS coordinates.
- **Hybrid AI via Firebase AI Logic (`firebase/ai`)**:
  - Uses `getAI`, `getGenerativeModel`, `GoogleAIBackend`, `InferenceMode.PREFER_ON_DEVICE`, `InferenceSource`, and strict JSON response schemas (`gemini-3.5-flash-lite` cloud fallback plus Chrome on-device Prompt API parameters).
  - Protected by Firebase App Check (`ReCaptchaEnterpriseProvider`).
  - Constrained strictly to the 8 allowed topic IDs (or explicit `uncertain` fallback) plus brief neutral incident extraction; never overrides emergency escalation or replaces local first-aid guidance.
- **Offline-First Progressive Web App**:
  - Valid `manifest.webmanifest`, standard and maskable PNG/SVG icons, custom dependency-free service worker (`public/sw.js`), and build-time asset precaching in `vite.config.ts`.
  - All 8 emergency protocols and UI screens run offline after the first production online visit while explicitly excluding Firebase AI, App Check, reCAPTCHA, external resources, and query-parameterized requests from SW caching.
- **Privacy Controls & Local Retention Limits**:
  - Structured incident drafts are stored locally on the device only (`resq-ai:incident-draft:v2`) with a **4-hour retention limit** after the last update, and are never uploaded automatically.
  - Users can disable persistence at any time or clear saved drafts from Settings or Handoff.
  - GPS coordinates, manual addresses, phone numbers, personal medical notes, AI prompts, and AI responses remain strictly in session memory and are never persisted to `localStorage`.

## Architecture Overview

```text
RESQ-AI/
├── index.html                  # App shell head, PWA manifest & icon links, fonts
├── vite.config.ts              # Vite config + build-time Service Worker precache injection
├── public/
│   ├── manifest.webmanifest    # PWA install metadata
│   ├── sw.js                   # Custom dependency-free offline Service Worker
│   ├── favicon.svg             # Vector mark
│   ├── icon-192.png            # 192x192 PWA icon
│   ├── icon-512.png            # 512x512 PWA icon
│   └── icon-maskable-512.png   # 512x512 maskable safe-zone PWA icon
└── src/
    ├── main.tsx                # Entry point: initializes Firebase, registers production SW
    ├── App.tsx                 # Shell state, history/popstate navigation, online/draft wiring
    ├── lib/
    │   ├── firebase.ts         # Modular Firebase App + App Check (reCAPTCHA Enterprise)
    │   ├── offlineCache.ts     # Safe SW registration & live cache status subscription
    │   └── draftStorage.ts     # Schema-validated localStorage draft store (4h TTL + opt-out)
    ├── services/
    │   └── hybridAi.ts         # Firebase AI Logic (PREFER_ON_DEVICE), PII scrubbing, JSON validation
    ├── data/
    │   └── topics.ts           # Canonical 8 TopicId definitions and official source references
    ├── i18n/
    │   ├── types.ts            # Strongly typed localization dictionary interface
    │   ├── en.ts / fr.ts / ar.ts # Complete EN / FR / AR content & clinical boundary copy
    │   ├── I18nProvider.tsx    # Runtime locale and <html lang/dir> RTL switching
    │   └── useI18n.ts          # Context hook
    ├── utils/
    │   ├── draftTokens.ts      # Canonical ID <-> localized label mapping across languages
    │   └── handoffSummary.ts   # Localized responder handoff text formatter
    ├── components/             # Header, ScreenHeader, Icons, WelcomeEmblem, Bdi
    ├── screens/                # 8 screens (Home, EmergencyType, MySymptoms, HelpSomeone,
    │                           #   GuidedInstructions, Library, Handoff, Settings)
    └── styles/tokens.css       # Design system CSS variables and 4px scale
```

## Local Setup

### Prerequisites

- Node.js 20+ (tested on Node v24.16.0) and npm.
- A Firebase project if enabling live hybrid AI inference and App Check.

### Installation

```bash
npm install
```

### Environment Variables

1. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

2. Populate `.env.local` with your Firebase Web App and reCAPTCHA Enterprise keys:

   ```dotenv
   VITE_FIREBASE_API_KEY=your-firebase-web-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
   VITE_FIREBASE_APP_ID=1:000000000000:web:exampleappid
   VITE_RECAPTCHA_ENTERPRISE_SITE_KEY=your-recaptcha-enterprise-site-key
   ```

> [!NOTE]
> `.env.local` is excluded by `.gitignore`. If environment variables are absent, Firebase AI features report an unconfigured state and all manual triage steps, local first-aid protocols, and responder handoff features continue to function normally.

### Firebase & App Check Setup

1. Create or select a Firebase project in the Firebase Console and register a Web App.
2. Enable **Firebase AI Logic** with the **Gemini Developer API** backend.
3. Enable **reCAPTCHA Enterprise** for your web domain and register the site key in **Firebase Console > App Check** for your Web App.
4. For local development on `localhost` or `127.0.0.1`:
   - [firebase.ts](src/lib/firebase.ts) sets `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true` automatically only when `import.meta.env.DEV` is true and the hostname is `localhost` or `127.0.0.1`.
   - Start `npm run dev`, open the browser console, copy the generated App Check debug token, and add it under **App Check > Apps > Manage debug tokens** in Firebase Console.

## Scripts

- `npm run dev`: Start Vite development server (`sw.js` offline cache is intentionally inactive in dev mode).
- `npm run lint`: Run Oxlint across `src/`.
- `npm run build`: Run strict TypeScript check (`tsc -b`) and build production bundle + precached `dist/sw.js`.
- `npm run preview`: Serve the production `dist/` build locally (needed to test production Service Worker registration, installability, and offline reloads).

## Known Limitations

- **Clinical validation**: Guidance steps summarize cited public documents from AHA, IFRC GFARC, and NHS (`2026-11-27`) and have not been reviewed or certified by a medical director or clinical board. Language fidelity in French and Modern Standard Arabic also requires specialist review prior to clinical use.
- **Regional settings**: No country emergency phone numbers are hardcoded; users should verify and optionally enter their local EMS number in Settings.
- **Hybrid AI availability**: On-device inference (`ON_DEVICE`) requires a Chromium browser with the Prompt API / Gemini Nano ready; otherwise Firebase AI Logic attempts `IN_CLOUD` inference (which requires network connectivity and valid App Check).
- **Sanitization scope**: Regex filtering in [hybridAi.ts](src/services/hybridAi.ts) removes common direct identifiers (emails, links, coordinates, phone-like sequences, explicit name phrases) before model calls, but **does not guarantee anonymity**.
- **Local persistence trade-offs**: Active drafts stored in `localStorage` remain unencrypted within the browser profile until cleared or expired after 4 hours. Disable local draft persistence in **Settings** when using shared or public devices.
- **External fonts**: Google Fonts stylesheets load when online and fall back to local system fonts when offline.

## Deployment Checklist

1. Confirm all environment variables are set in your hosting build environment (with App Check enforcement enabled and production origins allowlisted in reCAPTCHA Enterprise and Firebase Console).
2. Run `npm run lint` and `npm run build` and verify zero errors/warnings and valid `dist/sw.js` precache entries.
3. Serve over HTTPS (`https://`) so Service Worker, PWA installation, Geolocation, and reCAPTCHA Enterprise work in production.
4. Complete live Chrome DevTools QA: test Service Worker activation, offline reload across `EN`/`FR`/`AR` (`dir="rtl"`), PWA installability, persistence opt-out/expiry, `#handoff-observed` input editing, and live App Check + AI inference paths.

## License

Released under the [MIT License](LICENSE).
