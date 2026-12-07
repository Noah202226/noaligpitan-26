# Noa Ligpitan — Developer & Automation Architect Portfolio

Interactive 3D developer portfolio and live AI assistant (**ARKI_AI**) built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Three.js**, and the **Vercel AI SDK v6**.

- **Live Site:** [noaligpitan-26.vercel.app](https://noaligpitan-26.vercel.app)
- **GitHub:** [@Noah202226](https://github.com/Noah202226)
- **Email:** [noaligpitan26@gmail.com](mailto:noaligpitan26@gmail.com)

---

## Highlights

- **Adaptive Widescreen Executive HUD (`app/page.tsx`):** Responsive 2-column layout with an identity rail that compacts on detail tabs, direct Resume / Email / 1-click Copy actions, and animated Framer Motion transitions across 7 sections (`Mission`, `Solutions`, `AI Workflow`, `Tech & Skills`, `Projects`, `Experience`, `Credentials`).
- **Interactive 3D NeuralGrid Backdrop (`app/components/Scene.tsx`):** Full-screen native Three.js (`THREE.WebGLRenderer` + `THREE.Timer`) canvas with 2,000 additive particles, Page Visibility pause, and frame-rate-independent cursor parallax.
- **Multi-Provider Free-Tier AI Chat (`ARKI_AI`):**
  - Floating expandable chat modal (`app/components/Chat.tsx`) with imperative deep-link prompting (`ChatHandle.openWithPrompt`) from Services and AI Workflow cards.
  - Streaming backend (`app/api/chat/route.ts`) with **preflight stream verification** (`startVerifiedStream`), per-model cooldowns, per-IP sliding-window rate limiting (25 req/hr), ASCII-safe headers, and automatic fallback across **Groq**, **Google Gemini**, **OpenRouter**, **Cerebras**, and **Mistral**.
- **Single Source of Truth (`app/lib/data.js`):** All UI tabs and `ARKI_AI`'s system prompt (`getAiKnowledgeBase()`) read from `UNIFIED_DATA`.
- **Context Engineering & Guardrails (`AGENTS.md`, `context/`, `.agents/`):** Version-controlled architecture maps, visual Mermaid flow docs, ADRs, 9 workspace skills, and a deterministic `PreToolUse` command policy hook.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16.2 (App Router, Turbopack), React 19, TypeScript 5 |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, Plus Jakarta Sans / Inter / JetBrains Mono |
| **3D Graphics** | Three.js (`THREE.WebGLRenderer`, `THREE.Timer`) |
| **AI Streaming** | Vercel AI SDK v6 (`ai`, `@ai-sdk/react`, `@ai-sdk/groq`, `@ai-sdk/google`, `@ai-sdk/openai`), Zod |
| **Icons** | `lucide-react`, `react-icons` |

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (`.env.local`):**
   Add at least one AI provider key so `/api/chat` can stream responses:
   ```env
   GROQ_API_KEY=...
   GOOGLE_GENERATIVE_AI_API_KEY=...
   OPENROUTER_API_KEY=...
   CEREBRAS_API_KEY=...
   MISTRAL_API_KEY=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. **Run the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Verify TypeScript, ESLint, and Production Build:**
   ```bash
   node node_modules/typescript/bin/tsc --noEmit
   node node_modules/eslint/bin/eslint.js app/
   npm run build
   ```

---

## Documentation Hub (`context/`)

- [`context/ARCHITECTURE.md`](./context/ARCHITECTURE.md) — System architecture, directory map, and AI chat pipeline
- [`context/FLOWS.md`](./context/FLOWS.md) — End-to-end visual Mermaid flows across UI, 3D scene, and `ARKI_AI`
- [`context/DECISIONS.md`](./context/DECISIONS.md) — Architecture Decision Records (ADRs)
- [`context/APP_CONTEXT.md`](./context/APP_CONTEXT.md) — Living feature inventory and change log
- [`context/ROADMAP.md`](./context/ROADMAP.md) — Prioritized enhancement backlog
