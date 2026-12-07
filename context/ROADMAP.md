# Portfolio Roadmap & TODOs — `noaligpitan-dev26`

> Persistent backlog of planned improvements to strengthen Noa Ligpitan's portfolio for job applications and client acquisition. Check off items (`[x]`) as they are completed and log major updates in [APP_CONTEXT.md](./APP_CONTEXT.md).

---

## P1 — Critical for Recruiters & Job Applications

- [x] **Add GitHub Profile & Project Source Code Links**
  - Added GitHub (`https://github.com/Noah202226`) to `SOCIAL_LINKS` & Projects header in `app/page.tsx` and `UNIFIED_DATA.identity.github`.
  - Added `repo` links to `UNIFIED_DATA.projects` in `app/lib/data.js` (synced with `getAiKnowledgeBase()`) and rendered sibling `Code` + `Live Demo` buttons on project cards.
- [x] **Add 1-Click Resume (PDF) Download + Direct Email Contact**
  - Added `identity.email` (`noaligpitan26@gmail.com`) and `identity.resume` (Google Drive link) in `app/lib/data.js` (synced with `ARKI_AI`).
  - Added `Resume / CV ↗`, direct `mailto:` `Email`, and 1-click `Copy Email` actions in the Identity rail (`app/page.tsx`) and `SolutionsPanel.tsx` consultation CTA.
- [x] **Close the "Experience vs. Title" Gap**
  - Added **ArcTech Solutions (`Freelance Full-Stack Developer & Automation Architect`, `2023 — PRESENT`)** to `UNIFIED_DATA.experience` in `app/lib/data.js` (synced with `ARKI_AI`).
  - Upgraded DPWH Region 4A (highlighting internal IT monitoring & document automation utilities), 7-Eleven Philippines, Charmings Shopify Store, and Caffeinas Brew with structured impact highlights in `app/page.tsx`.

---

## P2 — Stronger Proof of Skill & Social Proof

- [ ] **Add Quantified Impact Metrics**
  - Add concrete numbers to `UNIFIED_DATA.experience` and `UNIFIED_DATA.projects` (e.g., hours saved/week on Dental Clinic bookkeeping, workstations/users supported at DPWH Region 4A, faster menu/order turnaround on RAKAPE & LuckyZDelicacies).
- [ ] **Diversify & Visually Showcase Projects**
  - Add screenshot thumbnails (in `public/projects/`) to project cards in `app/page.tsx`.
  - Feature at least 1 **Python / FastAPI / n8n / AI** project — plus consider adding **`ARKI_AI` (this portfolio's multi-provider LLM chat engine)** as a technical case study.
  - Include demo login credentials or read-only preview notes for any live demo behind authentication.
- [x] **Replace Arbitrary Skill Percentages (`92%`, `95%`, `98%`)**
  - Updated `app/components/sections/SkillsMatrix.tsx` to replace self-rated percentage bars with senior-friendly proficiency tiers (`Core Specialty`, `Primary Stack`, `Production`, `Daily Driver`), framed category icons, and practical focus notes.
- [ ] **Add Client or Supervisor Testimonials**
  - Add a compact testimonials block in `UNIFIED_DATA` (`app/lib/data.js`) featuring 1–2 short quotes from Dental Clinic, RAKAPE, LuckyZDelicacies owners, or a DPWH supervisor.

---

## P3 — Technical & Repository Polish

- [x] **Remove Unused Prototype Files & Unused Packages**
  - Deleted unused files: `app/components/sections/Navbar.tsx`, `app/components/sections/FeatureWork.tsx`, `app/components/streaming-text.ts`.
  - Uninstalled unused dependencies from `package.json`: `@ai-sdk/anthropic`, `@google/generative-ai`.
- [x] **Add OpenGraph & Twitter Preview Metadata**
  - Added `metadataBase`, `openGraph`, and `twitter` metadata in `app/layout.tsx` plus a dynamic `1200x630` Executive Slate social card in `app/opengraph-image.tsx`.
- [x] **Optimize Portrait Image & Replace Default README**
  - Replaced `<img>` with `next/image` (`<Image fill priority sizes="..." />`) in `app/page.tsx` for better LCP and 0 ESLint warnings.
  - Rewrote `README.md` with live link, architecture highlights, tech stack, setup steps, and `context/` hub links.

---

## Completed

- [x] Preflight stream verification (`startVerifiedStream`), ASCII-safe headers, multi-provider free-tier fallback chain, and inline `SYSTEM_ALERT` diagnostics (`app/api/chat/route.ts`, `app/components/Chat.tsx`).
- [x] Centralized `context/` hub (`AI_INSTRUCTIONS.md`, `ARCHITECTURE.md`, `APP_CONTEXT.md`, `ROADMAP.md`), root `AGENTS.md`, and reusable workspace skills (`.agents/skills/`).
- [x] Widescreen 2-column HUD layout, floating `ARKI_AI` popup chat modal, `Solutions` tab (Business & Personal services, Before→After blueprints, 4-step delivery workflow), operational case-study project cards, and mobile horizontal swipe lists.
