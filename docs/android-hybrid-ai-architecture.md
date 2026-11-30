# RESQ AI Native Android Hybrid AI Architecture Assessment

This assessment documents how a future native Android application for RESQ AI can adopt Firebase AI Logic with supported on-device Gemini Nano inference while preserving the existing canonical protocols and safety architecture. It is an engineering design note only; no native Android module was created in this repository.

## 1. Required Android SDK and Firebase Integration

To preserve a single AI architecture powered by Firebase AI Logic rather than introducing a second AI provider:

* **Core Firebase AI Logic Android SDK**: `com.google.firebase:firebase-ai` (`17.10.1`+ / Firebase Android BoM `v34.10.0`+).
* **Experimental On-Device Extension Module**: `com.google.firebase:firebase-ai-ondevice` (`16.0.0-beta01`), which connects Firebase AI Logic hybrid routing to Android **AICore** and the **ML Kit Prompt API** for Gemini Nano.
* **Hybrid Configuration Pattern**: Initialize `GenerativeModel` via `Firebase.ai(backend = GenerativeBackend.googleAI())` with `OnDeviceConfig(mode = InferenceMode.PREFER_ON_DEVICE)` and the configured cloud Gemini fallback model name, mirroring the web SDK (`InferenceMode.PREFER_ON_DEVICE`).
* **App Check Integration**: Keep Firebase App Check enabled for the Android app package inside the `resq-ai-2026` Firebase project so cloud fallback calls remain protected identically to the Web PWA.

## 2. Device Compatibility Conditions

Native Android on-device execution via `firebase-ai-ondevice` is hardware- and OS-gated:

* **Minimum Android API Level**: `minSdk >= 26` (Android 8.0 Oreo or higher), required by `firebase-ai-ondevice` and its ML Kit Prompt API dependency even when cloud-only modules support lower API levels.
* **System Service Requirement**: The device OEM must ship and enable the system-level **AICore** service with Gemini Nano provisioned.
* **Hardware Constraints**: Supported flagship tier chips with NPU acceleration, sufficient RAM, and adequate free internal storage (for example Google Pixel 8, Pixel 8a, Pixel 9 series, and selected qualifying OEM flagship devices). Devices without AICore support cannot download or run Gemini Nano locally and rely on cloud fallback online plus bundled local guidance offline.

## 3. Experimental Status and Operational Limits

* Android hybrid inference (`firebase-ai-ondevice` `16.0.0-beta01`) is explicitly classified as **Experimental** in official Firebase documentation: no standard SLA applies, APIs may change across releases, and usage is governed by ML Kit generative AI terms.
* On-device execution is currently scoped to single-turn generation (text or text plus single bitmap). Multi-turn sessions and unsupported structured features route to cloud models when online.
* Consequently, a native Android RESQ AI app must still enforce strict offline behavior: check actual on-device availability/readiness via AICore/SDK before offline inference, never attempt cloud fallback when offline, and keep all local first-aid guidance and handoff tooling unblocked regardless of AI status.

## 4. Sharing RESQ AI Protocols, Canonical IDs, and Media

The current web data layer cleanly separates canonical protocol definitions from UI copy, enabling direct cross-platform reuse:

* **Canonical Topic Allowlist (`TopicId`)**: Export the eight fixed topic IDs (`unresponsive`, `severe-bleeding`, `choking`, `burns`, `breathing-difficulty`, `chest-pain`, `allergic-reaction`, `fainting`) plus `'uncertain'`, system triage rules, and JSON output schema into shared JSON assets bundled in both Vite (`src/`) and Android (`assets/`).
* **Authored EN / FR / AR Medical Protocols & Attribution**: Package `TOPICS` source metadata and aligned step sequences from `src/data/topics.ts` and `src/i18n/{en,fr,ar}.ts` into canonical JSON protocol bundles loaded offline at zero network cost.
* **Verified Step Illustrations**: Bundle the existing `public/images/first-aid/` `.webp` and `.svg` illustrations keyed by `TOPIC_ACTION_STEP_IDS` (`topicId:stepId`) inside Android drawable/asset resources using the same `firstAidMedia.ts` manifest mapping.

## 5. Engineering Work Required for Native Android On-Device Support

1. Create an Android Gradle project registered with the existing `resq-ai-2026` Firebase project and App Check (Play Integrity provider).
2. Add shared script validation generating unified JSON protocol/media bundles for both web (`src/data/`) and Android (`app/src/main/assets/`) so all eight medical protocols stay byte-identical.
3. Implement a Kotlin triage repository backed by `com.google.firebase:firebase-ai` + `com.google.firebase:firebase-ai-ondevice` using `InferenceMode.PREFER_ON_DEVICE`, deterministic PII scrubbing, strict 8-topic JSON schema validation, and explicit offline blocking of cloud requests.
4. Build Android UI readiness reporting matching the Web PWA contract (hardware/AICore check, cloud availability when online, offline unavailability fallback, and immediate access to local guided protocols) and run instrumentation tests on both compatible Pixel hardware and non-AICore Android devices.
