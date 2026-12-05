import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_DIR = path.resolve(__dirname, "..");
const DEFAULT_POLICY_PATH = path.join(SKILL_DIR, ".local", "repo-policy.json");
const LOGS_DIR = path.join(SKILL_DIR, ".local", "logs");

const VALID_BATCHES = new Set(["client", "cleanup", "all-private"]);

function parseArgs(argv) {
  let apply = false;
  let batch = "client";
  let singleRepo = "";
  let policyPath = DEFAULT_POLICY_PATH;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--apply") {
      apply = true;
    } else if (arg === "--dry-run") {
      apply = false;
    } else if (arg === "--batch") {
      batch = argv[++i] ?? "";
    } else if (arg.startsWith("--batch=")) {
      batch = arg.slice("--batch=".length);
    } else if (arg === "--repo") {
      singleRepo = (argv[++i] ?? "").trim();
    } else if (arg.startsWith("--repo=")) {
      singleRepo = arg.slice("--repo=".length).trim();
    } else if (arg === "--policy") {
      policyPath = path.resolve(argv[++i] ?? "");
    } else if (arg === "--visibility" || arg.startsWith("--visibility=")) {
      console.error(
        "[BLOCKED] Custom --visibility flags are disabled. This script only supports one-way public -> private transitions."
      );
      process.exit(1);
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node .agents/skills/github-repo-hygiene/scripts/gh-repo-visibility.mjs [--dry-run | --apply] [--batch client|cleanup|all-private | --repo <repo-name>]"
      );
      process.exit(0);
    } else {
      console.error(`[ERROR] Unknown argument: ${arg}`);
      process.exit(1);
    }
  }

  if (!singleRepo && !VALID_BATCHES.has(batch)) {
    console.error(
      `[ERROR] Invalid --batch "${batch}". Allowed: client, cleanup, all-private`
    );
    process.exit(1);
  }

  return { apply, batch, singleRepo, policyPath };
}

function loadPolicy(policyPath) {
  if (!fs.existsSync(policyPath)) {
    console.error(`[ERROR] Local policy manifest not found: ${policyPath}`);
    console.error(
      "Create it from .agents/skills/github-repo-hygiene/references/repo-policy.example.json (kept inside gitignored .local/)."
    );
    process.exit(1);
  }

  const policy = JSON.parse(fs.readFileSync(policyPath, "utf8"));
  if (!policy.owner || typeof policy.owner !== "string") {
    console.error('[ERROR] Policy manifest missing valid "owner".');
    process.exit(1);
  }

  const protectedSet = new Set(
    (policy.protected_never_touch ?? []).map((n) => n.toLowerCase())
  );
  const keepPublicSet = new Set(
    (policy.keep_public ?? []).map((n) => n.toLowerCase())
  );

  return { policy, protectedSet, keepPublicSet };
}

function resolveTargets(policy, batch, singleRepo) {
  const client = policy.batches?.client ?? [];
  const cleanup = policy.batches?.cleanup ?? [];
  const allApproved = new Set([...client, ...cleanup].map((n) => n.toLowerCase()));

  if (singleRepo) {
    const normalized = singleRepo.replace(/^[^/]+\//, "");
    if (!allApproved.has(normalized.toLowerCase())) {
      console.error(
        `[ABORTED] Single repo "${normalized}" is NOT listed in batches.client or batches.cleanup of your local policy manifest.`
      );
      console.error("Add it to an approved batch in .local/repo-policy.json before targeting it.");
      process.exit(1);
    }
    return { label: `single:${normalized}`, targets: [normalized] };
  }

  if (batch === "client") return { label: "client", targets: [...new Set(client)] };
  if (batch === "cleanup") return { label: "cleanup", targets: [...new Set(cleanup)] };
  return { label: "all-private", targets: [...new Set([...client, ...cleanup])] };
}

function assertNoProtectedOverlap(targets, protectedSet, keepPublicSet) {
  const violations = targets.filter((repo) => {
    const key = repo.toLowerCase();
    return protectedSet.has(key) || keepPublicSet.has(key);
  });

  if (violations.length > 0) {
    console.error(
      "[ABORTED] Protected-repo lock triggered! Refusing to touch repos listed in protected_never_touch or keep_public:"
    );
    for (const v of violations) {
      console.error(`  - ${v}`);
    }
    process.exit(1);
  }
}

function runGh(args) {
  return execFileSync("gh", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

async function fetchPublicReposViaHttps(owner) {
  const results = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&page=${page}`,
      { headers: { "User-Agent": "github-repo-hygiene-dry-run" } }
    );
    if (!res.ok) {
      throw new Error(`GitHub public API returned HTTP ${res.status}`);
    }
    const items = await res.json();
    if (!Array.isArray(items) || items.length === 0) break;
    results.push(...items);
    if (items.length < 100) break;
  }
  return results.map((r) => ({
    name: r.name,
    visibility: "PUBLIC",
    isPrivate: false,
    homepageUrl: r.homepage || "",
    defaultBranch: r.default_branch || "",
    url: r.html_url || "",
  }));
}

async function inspectLiveState(owner, apply) {
  try {
    const activeLogin = runGh(["api", "user", "--jq", ".login"]);
    if (activeLogin.toLowerCase() !== owner.toLowerCase()) {
      console.error(
        `[ABORTED] Active gh account "${activeLogin}" does not match policy owner "${owner}".`
      );
      process.exit(1);
    }

    const raw = runGh([
      "repo",
      "list",
      owner,
      "--limit",
      "500",
      "--json",
      "name,visibility,isPrivate,homepageUrl,defaultBranchRef,url",
    ]);
    const parsed = JSON.parse(raw);
    return {
      source: "gh",
      repos: parsed.map((r) => ({
        name: r.name,
        visibility: String(r.visibility ?? (r.isPrivate ? "PRIVATE" : "PUBLIC")).toUpperCase(),
        isPrivate: Boolean(r.isPrivate),
        homepageUrl: r.homepageUrl || "",
        defaultBranch: r.defaultBranchRef?.name || "",
        url: r.url || "",
      })),
    };
  } catch (err) {
    const stderr = String(err?.stderr ?? err?.message ?? "");
    const isTlsErr = /x509|certificate signed by unknown authority|tls/i.test(stderr);

    if (apply) {
      console.error("[ABORTED] Cannot apply changes because gh CLI could not authenticate/connect.");
      if (isTlsErr) {
        console.error(
          "Cause: Local TLS certificate error in this shell (we never disable TLS verification)."
        );
        console.error(
          "Fix: Run the exact same --apply command directly in your authenticated Git Bash terminal:"
        );
        console.error(
          `  node .agents/skills/github-repo-hygiene/scripts/gh-repo-visibility.mjs --apply ${process.argv.includes("--repo") ? `--repo ${process.argv[process.argv.indexOf("--repo") + 1]}` : `--batch ${process.argv.includes("--batch") ? process.argv[process.argv.indexOf("--batch") + 1] : "client"}`}`
        );
      } else {
        console.error(stderr || err.message);
      }
      process.exit(1);
    }

    // Read-only --dry-run fallback via unauthenticated public GitHub API
    const publicRepos = await fetchPublicReposViaHttps(owner);
    return {
      source: isTlsErr ? "public-api-fallback-tls" : "public-api-fallback",
      repos: publicRepos,
    };
  }
}

function writeRollbackSnapshot(owner, batch, rows) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const snapshotPath = path.join(LOGS_DIR, `visibility-snapshot-${batch}-${stamp}.json`);
  const payload = {
    createdAt: new Date().toISOString(),
    owner,
    batch,
    direction: "public -> private",
    repositories: rows,
  };
  fs.writeFileSync(snapshotPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  return snapshotPath;
}

async function main() {
  const { apply, batch, singleRepo, policyPath } = parseArgs(process.argv.slice(2));
  const { policy, protectedSet, keepPublicSet } = loadPolicy(policyPath);
  const { label, targets } = resolveTargets(policy, batch, singleRepo);

  // HARD GUARD: Abort immediately if any target overlaps protected or keep_public sets
  assertNoProtectedOverlap(targets, protectedSet, keepPublicSet);

  console.log(`\n=== GitHub Repo Hygiene (${apply ? "APPLY MODE" : "DRY-RUN PREVIEW"}) ===`);
  console.log(`Owner:      ${policy.owner}`);
  console.log(`Scope:      ${label} (${targets.length} configured target repo${targets.length === 1 ? "" : "s"})`);
  console.log(`Protected:  ${protectedSet.size} locked + ${keepPublicSet.size} keep_public (verified 0 overlap)`);

  const live = await inspectLiveState(policy.owner, apply);
  const repoMap = new Map(live.repos.map((r) => [r.name.toLowerCase(), r]));

  if (live.source.startsWith("public-api-fallback")) {
    console.log(
      "Notice:     gh CLI hit a local TLS/auth error in this shell; dry-run checked public repos via GitHub REST API."
    );
    console.log(
      "            Run --apply in your authenticated Git Bash terminal (where gh connects cleanly)."
    );
  }

  const willPrivatize = [];
  const alreadyPrivateOrMissing = [];

  for (const name of targets) {
    const info = repoMap.get(name.toLowerCase());
    if (!info) {
      alreadyPrivateOrMissing.push({
        name,
        status: live.source === "gh" ? "NOT_FOUND" : "ALREADY_PRIVATE_OR_NOT_PUBLIC",
      });
    } else if (info.isPrivate || info.visibility === "PRIVATE") {
      alreadyPrivateOrMissing.push({ name: info.name, status: "ALREADY_PRIVATE" });
    } else {
      willPrivatize.push(info);
    }
  }

  // Audit any unclassified public repos so nothing slips past the user's awareness
  const allKnown = new Set([
    ...protectedSet,
    ...keepPublicSet,
    ...(policy.batches?.client ?? []).map((n) => n.toLowerCase()),
    ...(policy.batches?.cleanup ?? []).map((n) => n.toLowerCase()),
  ]);
  const unclassifiedPublic = live.repos.filter(
    (r) => !r.isPrivate && r.visibility === "PUBLIC" && !allKnown.has(r.name.toLowerCase())
  );

  console.log(`\nTo switch PUBLIC -> PRIVATE: ${willPrivatize.length}`);
  console.log(`Already private / skipped:   ${alreadyPrivateOrMissing.length}`);
  console.log(`Unclassified public repos:   ${unclassifiedPublic.length}`);

  if (willPrivatize.length > 0) {
    console.log("\nTarget repositories (PUBLIC -> PRIVATE):");
    for (const r of willPrivatize) {
      const deployNote = r.homepageUrl ? ` [live: ${r.homepageUrl}]` : "";
      console.log(`  - ${policy.owner}/${r.name}${deployNote}`);
    }
  }

  if (unclassifiedPublic.length > 0) {
    console.log("\n[WARN] Unclassified public repos (untouched — add to policy to classify):");
    for (const r of unclassifiedPublic) {
      console.log(`  - ${policy.owner}/${r.name}`);
    }
  }

  if (!apply) {
    const applyFlag = singleRepo ? `--repo ${singleRepo}` : `--batch ${batch}`;
    console.log("\n[DRY-RUN COMPLETE] Zero repositories were modified.");
    console.log(
      `To apply this exact scope from your Git Bash terminal:\n  node .agents/skills/github-repo-hygiene/scripts/gh-repo-visibility.mjs --apply ${applyFlag}\n`
    );
    return;
  }

  if (willPrivatize.length === 0) {
    console.log("\n[DONE] Nothing to change — all target repos in this scope are already private.");
    return;
  }

  const snapshotLabel = singleRepo ? `single-${singleRepo.replace(/[^a-z0-9._-]/gi, "_")}` : batch;
  const snapshotPath = writeRollbackSnapshot(policy.owner, snapshotLabel, willPrivatize);
  console.log(`\nRollback snapshot saved (gitignored): ${snapshotPath}`);
  console.log("Applying one-way visibility updates (public -> private)...\n");

  let succeeded = 0;
  let failed = 0;

  for (const r of willPrivatize) {
    const fullName = `${policy.owner}/${r.name}`;
    try {
      runGh([
        "repo",
        "edit",
        fullName,
        "--visibility",
        "private",
        "--accept-visibility-change-consequences",
      ]);
      succeeded++;
      console.log(`  [OK]  ${fullName} -> PRIVATE`);
    } catch (err) {
      failed++;
      const msg = String(err?.stderr ?? err?.message ?? "").split(/\r?\n/)[0];
      console.error(`  [ERR] ${fullName}: ${msg}`);
    }
  }

  console.log(`\n=== Summary ===`);
  console.log(`Updated to PRIVATE: ${succeeded}`);
  console.log(`Failed:             ${failed}`);
  console.log(`Snapshot log:       ${snapshotPath}`);
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("[FATAL]", err.message);
  process.exit(1);
});
