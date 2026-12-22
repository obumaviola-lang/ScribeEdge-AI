# ScribeEdge Wordcraft

ScribeEdge Wordcraft turns rough meeting notes and research excerpts into
structured summaries, decisions, action items, and open questions. It is an
offline-first workspace built for the Firebase AI Logic #BuildHybridAI 2026
hackathon.

## Live demo

- App: [scribeedge-wordcraft.lovable.app](https://scribeedge-wordcraft.lovable.app)
- Demo video: [Watch on YouTube](https://youtu.be/6IQPpqJdSmg)

## Hybrid AI architecture

Summarization follows a three-tier flow:

1. **On-device:** Chrome Built-in AI (Gemini Nano) is tried first through the
   `LanguageModel` API. Successful results show the **On-device** badge.
2. **Cloud:** If the on-device model is unavailable or fails, Firebase AI Logic
   calls `gemini-2.5-flash`. When configured with a reCAPTCHA Enterprise site
   key, Firebase App Check attests requests. Cloud results show **Cloud AI**.
3. **Offline/demo:** If cloud AI is not configured or cannot be reached, a
   deterministic local extractor produces the structured result and shows the
   **Demo** badge.

Notes and summaries are stored only in this browser's local storage. Notes sent
to the cloud fallback are processed by Firebase AI Logic; do not include
sensitive information unless that is appropriate for your Firebase project.
App Check enforcement must be enabled in the Firebase console after configuring
the provider.

Lecture recordings are saved in this browser's IndexedDB and remain available
after a refresh. Transcription requires a connection and the optional FastAPI
service below; when offline, audio stays on the device until you reconnect.
Uploaded audio is temporarily stored by the API, sent to Gemini for
transcription, and deleted when the request completes. Set appropriate retention
and access controls for your deployment.

## Local setup

1. Clone the repository and enter the project:

   ```sh
   git clone https://github.com/obumaviola-lang/ScribeEdge-AI.git
   cd ScribeEdge-AI
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env.local` and fill in the Firebase Web app values
   and reCAPTCHA Enterprise site key. The transcription API loads its server
   settings from the process environment, `.env.local`, or `.env` in the
   repository root (`.env.local` takes precedence):

   ```sh
   cp .env.example .env.local
   ```

   In PowerShell, use `Copy-Item .env.example .env.local`. Register a Firebase
   Web app, enable Firebase AI Logic, and configure reCAPTCHA Enterprise in
   Firebase App Check. The keys are client-side configuration, not private
   server credentials. Never put a reCAPTCHA secret or debug token in this file.
   The Firebase and App Check settings are optional: without them, the app still
   tries on-device inference and then the local Demo fallback.

4. Start the development server:

   ```sh
   npm run dev
   ```

5. To try the on-device tier, use a supported, up-to-date Chrome desktop
   browser. Open `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`,
   enable **Prompt API for Gemini Nano**, and restart Chrome. The first use may
   need to download the Gemini Nano model. If the flag or model is unavailable,
   the app automatically uses Firebase AI Logic when configured, then Demo.

## Audio transcription API

The browser can record or upload MP3, WAV, M4A, OGG, and WebM audio. To enable
transcription, install the Python service dependencies and start the API in a
second terminal:

```powershell
python -m pip install -r api\requirements.txt
python -m uvicorn api.main:app --host 127.0.0.1 --port 8000
```

Set `GEMINI_API_KEY` in `.env.local` or `.env` (without a `VITE_` prefix), or
provide it through the server environment. Never commit the key or expose it
through a Vite variable. In another terminal, run `npm run dev`. Vite forwards
`/api` requests to `SCRIBEEDGE_API_TARGET` from the env files, defaulting to
`http://127.0.0.1:8000`. The API
defaults to the `gemini-transcribe-1` model and uses a smart-transcription
instruction to clean up filler words while preserving meaning. Configure
`GEMINI_TRANSCRIPTION_MODEL` to override the model,
`MAX_AUDIO_SIZE_MB` (default `50`) to limit upload size, and
`MAX_AUDIO_DURATION_SECONDS` (default `1800`) to limit recording length.
Configure `VITE_TRANSCRIPTION_API_BASE_URL` to call a deployed API directly
(leave it blank to use the same-origin `/api` route). For cross-origin calls,
also set `TRANSCRIPTION_ALLOWED_ORIGINS` on FastAPI to the frontend origin.
The deployment health check is available at `GET /api/health`.
Alternatively, route `/api` to FastAPI through your production reverse proxy.
The deployment target is environment-specific; apply your normal
authentication, rate limiting, and HTTPS controls.

For local development with App Check, the app enables Firebase's debug-token
support on localhost. Safelist the token shown in the browser console in the
Firebase console under **App Check > Apps > Manage debug tokens**. Keep the
token private and do not use it in production.

## Build

```sh
npm run build
npm run preview
```

## License

ScribeEdge Wordcraft is licensed under Apache-2.0. See [LICENSE](./LICENSE).
