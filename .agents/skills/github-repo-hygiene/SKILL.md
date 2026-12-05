---
name: github-repo-hygiene
description: >-
  Safely audits and manages GitHub repository visibility (public to private)
  across accounts containing both client production repos and personal showcase
  projects. Enforces strict non-destructive rules, protected-repo locks,
  gitignored local client manifests, mandatory dry-run previews, rollback
  snapshots, and explicit user approval before any remote change. Use whenever
  the user asks to audit, clean up, or change visibility on GitHub repos.
---

# GitHub Repository Hygiene & Safety Workflow

Use this workflow for **any** GitHub repository audit or visibility cleanup. Because the account contains active client deployments and personal showcase projects, every step enforces defense-in-depth restrictions.

## Non-Negotiable Safety Rules

1. **Never delete, rename, archive, or transfer any repository.** (`gh repo delete`, `gh repo rename`, `gh repo archive`, and `gh api -X DELETE` are hard-blocked by `.agents/scripts/command-policy.mjs`.)
2. **One-way visibility safety (`public -> private` only).** Never switch a private repository to `public` via agent or script; exposing a repository publicly must always be done manually by the owner in GitHub's web UI.
3. **Never commit client repository lists or rollback logs to Git.** All concrete manifests and snapshots must live inside the gitignored `.agents/skills/github-repo-hygiene/.local/` directory. Only generic templates belong in `references/`.
4. **Protected-repo lock always wins.** Any repository listed in `protected_never_touch` or `keep_public` in `.local/repo-policy.json` can never be modified by the script—overlap causes an immediate abort.
5. **Never bypass TLS verification.** If `gh` hits a local TLS proxy/certificate error inside the agent shell, report it cleanly and give the user the exact guarded command to execute in their authenticated terminal (e.g., Git Bash).
6. **Dry-run before apply, always.** Never pass `--apply` until the user has reviewed the `--dry-run` output and explicitly approved the exact batch via `ask_question`.

## Steps

1. **Verify Local Policy Exists (and Is Gitignored):**
   - Confirm `.agents/skills/github-repo-hygiene/.local/repo-policy.json` exists (use [repo-policy.example.json](./references/repo-policy.example.json) as the schema template if creating it for the first time).
   - Never stage or commit anything under `.local/`.

2. **Run Mandatory Dry-Run Preview:**
   - Run the guarded script in `--dry-run` mode (auto-allowed by `command-policy.mjs`):
     ```powershell
     node .agents/skills/github-repo-hygiene/scripts/gh-repo-visibility.mjs --dry-run --batch client
     # Or canary-test a single approved repo first:
     node .agents/skills/github-repo-hygiene/scripts/gh-repo-visibility.mjs --dry-run --repo <repo-name>
     ```
     Supported `--batch` values: `client`, `cleanup`, `all-private`. Single `--repo <name>` must still exist in an approved batch and never overlap `protected_never_touch` or `keep_public`.
   - Inspect the output table: confirm zero protected/keep-public overlaps, review live Vercel/homepage flags, and note how many repositories are currently public vs. already private.

3. **Request Explicit User Approval (`ask_question`):**
   - Present the exact batch name, count of repos transitioning `public -> private`, and the exact count of repos remaining `public`.
   - Call `ask_question` with clickable choices (e.g., `Apply batch: client`, `Apply batch: all-private`, `Cancel — make no changes`).
   - **STOP and wait for approval.**

4. **Apply Changes Safely (Guarded Script Only):**
   - Run with `--apply` (triggers `force_ask` confirmation in `command-policy.mjs`):
     ```powershell
     node .agents/skills/github-repo-hygiene/scripts/gh-repo-visibility.mjs --apply --batch <approved-batch>
     ```
   - The script automatically:
     - Verifies the active `gh` user matches `policy.owner`
     - Re-checks `protected_never_touch` & `keep_public` locks
     - Saves a timestamped pre-change rollback snapshot to `.local/logs/`
     - Switches only approved currently-public repos from `public` to `private`
   - If `gh` fails with an `x509` / TLS error in the agent shell, do **not** bypass TLS—give the user the exact `--apply` command to run directly in their Git Bash terminal where `gh` is authenticated.

5. **Post-Run Verification:**
   - Re-run `--dry-run --batch all-private` (or verify remaining public repos) and confirm that **only** the expected `keep_public` / `protected_never_touch` repositories remain publicly visible.
