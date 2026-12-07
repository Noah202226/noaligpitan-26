# Architecture Decision Records (ADRs) — `noaligpitan-dev26`

> Short records capturing **why** critical technical choices were made. Read this before refactoring core files so past bug fixes are never accidentally undone.

---

## ADR-001: Preflight Stream Verification Before Returning HTTP 200
- **Date:** 2026-11-22
- **File:** `app/api/chat/route.ts` (`startVerifiedStream`)
- **Context:** Vercel AI SDK v6's `streamText()` is lazy/non-blocking—it returns a `StreamTextResult` immediately before the upstream LLM API responds. Returning `result.toUIMessageStreamResponse()` directly inside a `try/catch` fallback loop caused `/api/chat` to commit HTTP `200` on a broken model (`404 model_not_found`) and silently drop the response without trying fallback providers.
- **Decision:** Pull chunks from `result.toUIMessageStream()` via `startVerifiedStream()` until the first real output chunk (`text-delta`, `reasoning-delta`, `tool-input-*`, or `finish`) arrives, buffer those initial chunks, and only then construct the `ReadableStream` passed to `createUIMessageStreamResponse()`.
- **Consequence:** Upstream `404`, `401/403`, `429`, `503`, and timeout failures throw cleanly before headers are sent, enabling true multi-provider fallback and structured `503` JSON diagnostics.

---

## ADR-002: Strictly ASCII-Safe Custom HTTP Response Headers
- **Date:** 2026-11-22
- **File:** `app/api/chat/route.ts` (`toSafeHeaderValue`)
- **Context:** An em-dash (`—`, U+2014) inside `X-Fallback-Notice` caused `new Headers()` inside `createUIMessageStreamResponse()` to throw a `TypeError` (ISO-8859-1 ByteString violation), which triggered `catch` on every otherwise-succeeding fallback model.
- **Decision:** Pass all custom response header values (`X-Model-Used`, `X-Provider`, `X-Fallback-Notice`) through `toSafeHeaderValue()` (`value.replace(/[^\x20-\x7E]/g, "-")`).
- **Consequence:** Custom headers can never crash `Response` construction regardless of model labels or fallback strings.

---

## ADR-003: `.chat(modelId)` for OpenAI-Compatible Third-Party Providers
- **Date:** 2026-11-22
- **File:** `app/api/chat/route.ts` (`buildModel`)
- **Context:** In `@ai-sdk/openai` v3, calling `createOpenAI({ baseURL })(modelId)` defaults to OpenAI's `/v1/responses` endpoint, which third-party OpenAI-compatible gateways (OpenRouter, Cerebras, Mistral) do not universally implement.
- **Decision:** Explicitly invoke `.chat(config.modelId)` on `createOpenAI({ apiKey, baseURL })` so requests target `/v1/chat/completions`.
- **Consequence:** OpenRouter (`openrouter/free`), Cerebras, and Mistral work seamlessly with zero extra SDK packages.

---

## ADR-004: Static Single Source of Truth (`UNIFIED_DATA`) Instead of a Database
- **Date:** 2026-11-22
- **File:** `app/lib/data.js`
- **Context:** Portfolio content changes infrequently, and zero external DB keeps latency low, hosting \$0, and deployment trivial.
- **Decision:** Keep all structured portfolio data in `UNIFIED_DATA` and derive the AI chatbot's knowledge base via `getAiKnowledgeBase()`.
- **Migration Trigger:** Introduce a database (e.g., Convex, Appwrite, or Supabase) only when persistent chat logging, an admin CMS editor, or multi-instance rate limiting is explicitly needed.

---

## ADR-005: Imperative `ChatHandle` (`useImperativeHandle`) for External Chat Deep-Linking
- **Date:** 2026-11-22
- **Files:** `app/components/Chat.tsx`, `app/page.tsx`, `app/components/sections/SolutionsPanel.tsx`
- **Context:** Clicking *"Ask ARKI_AI"* on a service card needs to open the floating chat modal and submit a prompt immediately. Driving that through a prop + `useEffect` calling `setState` triggers React 19 / ESLint `react-hooks/set-state-in-effect` issues and extra render cycles.
- **Decision:** Expose `ChatHandle` (`openWithPrompt(prompt: string)`) via `useImperativeHandle` on `Chat.tsx` and invoke `chatRef.current?.openWithPrompt(prompt)` directly inside click handlers.
- **Consequence:** Deterministic, zero-effect-cascade opening and prompt submission with clean React 19 lint compliance.

---

## ADR-006: Executive Slate & Electric Cyan Typography and Color System
- **Date:** 2026-11-23
- **Files:** `app/layout.tsx`, `app/globals.css`, `app/components/Scene.tsx`, `app/page.tsx`, `app/components/Chat.tsx`, `app/components/sections/*.tsx`
- **Context:** `app/globals.css` previously overrode `body` with `Arial, Helvetica, sans-serif`, and heavy ALL-CAPS monospace + 6 competing accent colors on ultra-transparent (`bg-white/[0.03]`) panels reduced scannability and let the 3D orb bleed behind text.
- **Decision:** Adopt `Plus Jakarta Sans` (`--font-display`) for Title Case headings, `Inter` (`--font-sans`) for body/UI/chat prose, and `JetBrains Mono` (`--font-mono`) strictly for code, file paths, dates, and tech badges — self-hosted locally via `@fontsource-variable/*` so `next build` works 100% offline with zero Google Fonts TLS/network build failures; enforce a 60/30/10 Executive Slate palette (`#090D16` canvas, `bg-[#0d1424]/90` frosted main panel, `bg-slate-800/55` cards, Sky Cyan `#38BDF8` primary navigation/accents, Warm Amber `#F59E0B` primary CTAs, Emerald/Rose strictly for semantic states) with icon-assisted Title Case navigation tabs.
- **Consequence:** High-contrast, fast-scanning reading hierarchy while preserving the 3D `NeuralGrid` ambiance around the edges.

---

## ADR-007: Native Three.js + `THREE.Timer` in `Scene.tsx` (Replacing R3F `THREE.Clock`)
- **Date:** 2026-12-07
- **Files:** `app/components/Scene.tsx`, `package.json`
- **Context:** Three.js `0.183.2` deprecated `THREE.Clock` in favor of `THREE.Timer`, while `@react-three/fiber@9.x` still instantiates `new THREE.Clock()` on every `<Canvas>` mount (native `THREE.Timer` support is only in R3F v10 beta). Meanwhile, `Scene.tsx` only renders three lightweight primitives (wireframe cube, 2,000 additive particles, and a center sphere).
- **Decision:** Drive `Scene.tsx` directly with pure `three@0.183.2` (`THREE.WebGLRenderer` + `THREE.Timer` with `timer.connect(document)`, `timer.update(timestamp)`, frame-rate-independent damping `1 - Math.exp(-3 * delta)`, and full WebGL resource disposal on unmount) and uninstall `@react-three/fiber` and `@react-three/drei`.
- **Consequence:** Eliminates the `THREE.Clock` deprecation warning natively with zero `console.warn` hacks, pauses cleanly across browser tab switches via the Page Visibility API, and reduces client JavaScript bundle size.
