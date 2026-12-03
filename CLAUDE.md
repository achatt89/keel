# Keel — Project CLAUDE.md

## What this is
keel is a Claude Code plugin/skill that interviews founders about a greenfield idea and generates a tailored, cross-referenced suite of foundational documents to build from.

## Quick orientation

| Path | What |
|------|------|
| plugins/keel/.claude-plugin/plugin.json | Plugin manifest |
| plugins/keel/skills/keel/SKILL.md | Skill definition (the agent brain) |
| plugins/keel/skills/keel/references/ | Interview personas, document catalog, conventions, templates (`templates/adr/`, `templates/workflows/`), upgrade + archive guides |
| .agents/skills/modern-web-guidance/ | Modern web guidance skill (auto-pulled) |
| .claude/skills/impeccable/ | Impeccable FE quality skill |
| site/ | Docs site (React + TLA design system) → GitHub Pages at keel.thelogicatelier.com |
| docs/site/ | Docs page content (markdown) the site renders |
| skills-lock.json | Installed skills manifest |

## Active skills in this project

**impeccable** (FE quality): PostToolUse hook fires after Edit/Write on UI files in site/.
Invoke: /impeccable audit site/
Key commands: audit, critique, polish, typeset, adapt, harden

**modern-web-guidance**: PostToolUse reminder fires when HTML/CSS/JS files are edited.
Invoke: npx -y modern-web-guidance@latest search "<query>"
Trigger: any HTML/CSS/JS/TS edit in site/

## Working agreements
- Branch per feature off main
- Parallel work in separate git worktrees: git worktree add -b feat/name ../keel-feat-name
- Commit messages: conventional commits (feat:, fix:, docs:, chore:)
- FE changes in site/: consult modern-web-guidance first, impeccable audit after
- Docs content lives in `docs/site/*.md` (+ `docs/site/commands.json`); `site/` renders it, `.github/workflows/pages.yml` deploys on push to main
- After each significant change: update CHANGELOG.md

## Release (every version)
1. Bump the version stamps (SKILL.md `userVersion` = newest user-facing release): plugin.json, marketplace.json (metadata + plugin entry +
   description line), SKILL.md `metadata.version`, `templates/keel-meta.json` `keelVersion`. The docs site reads release.json.
2. Add the CHANGELOG entry `## [X.Y.Z] — YYYY-MM-DD` (lead paragraph = summary; `- **Highlight** …` bullets).
   If nothing a keel user sees changes (CI, release tooling, docs-source moves), put
   `<!-- audience: internal -->` on the line under the heading. Internal releases keep SKILL.md
   `userVersion` on the newest user-facing release; `--check` enforces it.
3. `node scripts/release.mjs` regenerates `release.json` + `RELEASE.md` (never edit them by hand);
   `node scripts/release.mjs --check` must pass before committing.
4. Branch `feat/keel-X` → `git merge --no-ff` → annotated tag `keel--vX.Y.Z` → push main + tag.
   CI (`.github/workflows/release.yml`) re-checks and verifies the tag; its repository_dispatch to
   the TLA site stays commented out until the founder enables it.
Feed schema: `schemas/release-v1.schema.json` (additive changes only within v1).

## Document locations
keel documents projects using the templates in references/templates/. The document it generates for this REPO (what you're reading) is itself a usage of the keel convention.

## Current status
Docs site cutover (no plugin version): `site/` (React, TLA DS from GitHub Packages) deploys to keel.thelogicatelier.com via `.github/workflows/pages.yml`; old `docs/index.html` single page retired.

v2.6.10 — bug fix from the 2.6.9 study rerun: /keel check workflow-placeholder skips the verbatim change-template.js (2.6.8 regression: no fresh suite checked clean), adr-status-stale reads only branch-like names in "on `…`", agents merge review has a fallback reviewer when the security skill was declined. Founder OK 1 Dec (k_ship). Pushed with tag keel--v2.6.10 (also publishes 2.6.9 and the 2.6.8 notes fix).

v2.6.9 — absent founder (study judgement): standing rules "Who accepts a decision" (Deciders tag) + "Merge review" (agents|founder, Reviewed-by trailers, Merge step 2b) + Human gates table; stated goals stay Must in BRD; RUNBOOK stub keeps 4 Until-then lines; upgrade proposes them. Rerun 1 Dec: 33/40 vs 33/40. Founder merged it (k_merge); published with 2.6.10.

v2.6.8 — bug fix from the Keel study (cortextOS v2 brief): phase scripts run tasks in waves (dependent tasks in a later wave, each wave merged before the next), reserved ADR numbers fixed in the script ("ADR-NNN slug"; next free counts reserved rows), double-quoted strings + node --check (apostrophe bug), {{…}} = generation / <…> = run time, scripts no longer cite references/templates paths, doc-sync git add per existing path; /keel check workflow-syntax + workflow-placeholder; upgrade proposes regenerating unstarted phase scripts. Self-tests green. Pushed with tag keel--v2.6.8 (1 Dec, founder OK).

v2.6.7 — bug fix, doc sync enforced: `.keel/doc-sync-gate.mjs` blocks code with no doc sync after it (doc-sync commit, or CHANGELOG [on-branch] + status rows) at Stop (keel-gates.mjs), git pre-merge-commit into trunk and pre-push to trunk; only exemption a `Keel-No-Doc-Sync: <reason>` trailer (refused for feat, empty/placeholder, dependency/build/deploy/schema files); upgrade installs it every time (--install), /keel check gate-missing. Self-tests green. Founder rule 27 Nov. Merged to main locally; tag keel--v2.6.7 not pushed yet (needs founder OK).

v2.6.6 (internal) — release notes only: 2.6.5 entry gives the measured result in place of "Not measured"; userVersion stays 2.6.5. Founder OK 22 Nov (measured run + 2.6.x release path). Merged to main.

v2.6.5 — drift check reads keystone, index and plan checkboxes: adr-status-stale also scans AGENTS.md/CLAUDE.md table rows (named phase only), adr-mention-stale (README/docs index/keystone calls an Accepted/Built ADR reserved/proposed), deliverable-unticked (✅/merged phase, `- [ ]` whose files exist); doc sync Step 7 re-reads invariants table, open Deferred rows, merged-phase deliverables, index ADR lines; Merge stage ticks deliverables. Measured 22 Nov (n=3, USD 5.79): drift 1 of 3, bar (≤1 of 9) NOT met; the 3 checked drift kinds did not recur, the failure was a Gap cell understating tests (evals/results/measured-2.6.5.md). No-model replay on eval v2 folders: catches 3 of 4 failing sessions. Founder OK 19 Nov. Merged to main.

v2.6.4 — BRD says only what was decided: Assumptions Source column (transcript answer / ADR / unvalidated), code behaviour goes to ADR or LLD, RSK mitigations cite ADRs; doc sync Step 7 compares BRD/RSK/PRD statements with code; Merge stage: all substitutions in one commit, ticks the doc-sync gate, defers open gates, runs check.mjs; gates checkable here; /keel check status-lag (incl. README), brd-unsourced. Eval v2 (n=9): 0 BRD/ADR contradictions, no stalls; drift 4 of 9 (keystone invariants, docs index, plan detail) — pass rule NOT met. Founder chose ship as is (17 Nov); 4 deterministic candidates → 2.6.5 backlog. Merged to main.

v2.6.3 — docs under test: README examples in examples/ run by examples.test.*, error tables carry keel:asserts tests (conventions, plan standing rule + exit gate, phase/change Build briefs, doc-sync gap); /keel check docs-untested. Signal n=1: README contradictions 0 of 3 sessions; drift 3/3 from generated BRD detail (2.6.4). Founder-approved 16 Nov. Merged to main.

v2.6.2 — doc sync reconciles ADR Status + Build deviation for every ADR the work touched or whose phase it advanced (re-checks earlier "not built" text), compares ARCHITECTURE/LLD/README with the code, runs .keel/check.mjs (Step 9); phase completion naming an ADR is never status-only; /keel check adr-status-stale. Measured on eval v1 inventory: ADR/design-doc drift 0 of 6 sessions; pass rule (≤1 of 9) NOT met — README detail in 2 of 6 (2.6.3). Founder chose ship as is. Merged to main.

v2.6.1 — every document type in every project: a type that does not apply yet is a stub (templates/STUB.md: reason, trigger, where the facts live; `<!-- keel:stub trigger=… -->`); catalog Stubs table; generation reads the catalog in full; /keel check missing-type, stub-triggered, rules-missing; upgrade proposes stubs (MISSING_DOC). Founder-approved 16 Nov. Merged to main.

v2.6.0 — leaner output, full doc set kept: slim keystone (fresh load 16.1 → 8.7 KB), proportional doc sync, keel-gates Stop hook, Stops + end-of-run report; slim SKILL.md router + references/modes/ (100 → 11.5 KB); .claude/rules/ by path + header on new ADRs only; /keel check (read-only drift); Verify real check + failSeen + --evidence; split relinks ToC anchors (--relink); team answers (opt-in). Evals: v0 baseline + 2.6.0 regression. Merged to main.

v2.5.6 — backlog fixes: `--split` refuses a "Part of" link outside the project or its folder (security); plain `FILE.md §N` refs repointed on split; `--closeout` prints open deferred rows (italic placeholder row never counted; template status `—`) and the closeout number (N.5, else next free N.x); scope branch may start off an unmerged upgrade branch. Self-test case per fix. Parked note `docs/discussions/hosted-answer-link.md`. Merged to main.

v2.5.5 (internal) — documentation policy + docs-site Roadmap page (docs/site/19-roadmap.md): full doc set always generated; execution tier (AGENTS/CLAUDE.md, COMMANDS, plan, runbook, deployment) may be shortened, record tier (BRD, PRD, ADRs, HLD, LLD, NFR, threat model…) stays full and drift-checked; no doc type removed without typed founder OK. No /keel behaviour change; userVersion stays 2.5.4. Merged to main.

v2.5.4 — ADR index budget: the verdict reason says when 320 B × ADRs overrides an explicit `budgets` entry (the entry is a floor). Merged to main.

v2.5.3 — release audience: CHANGELOG `<!-- audience: internal -->`; release.json `latest` + per-version `audience`; RELEASE.md/badge/update notices show user-facing releases only; 2.5.0–2.5.2 marked internal. Merged to main.

v2.5.2 — release.json `install.tools` (per-tool install methods; Claude Code only — Codex/Antigravity untested). Merged to main.

v2.5.1 — docs source `docs/site/*.md` (18 pages, frontmatter spec in docs/site/README.md) for keel.thelogicatelier.com; Pages unchanged until cutover. Merged to main.

v2.5.0 — release feed: `release.json` (schema `schemas/release-v1.schema.json`) + `RELEASE.md`
generated by `scripts/release.mjs` from CHANGELOG; `--check` guards all six version stamps; CI
workflow `release.yml` (dispatch to TLA site commented out). Merged to main.

v2.4.3 — split mechanics finished for the cortextOS report: stubs/ADR dir never split parents,
nested families checked, recursive ordered cuts (07→07a), tables split by rows, ADR files never
rewritten ("Moved sections" instead), backticked anchors repointed, `--where` for writers,
`--move-out` for the keystone, checker installed on every upgrade. Merged to main.

v2.4.2 — one verdict per doc from `doc-size.mjs` (ok/waived/archive/split/manual + reason);
archives never budgeted/split; ADR folder no longer mistaken for a split; ADR index budget scales;
waivers in meta.json (reason + reviewed); keystone moves sections out, never compresses;
idempotent `--split`. Fixes cortextOS 2.4.1 upgrade conflicts. Merged to main.

v2.4.1 — split-aware doc sync: `doc-size.mjs --split` (deterministic, verbatim, fence-safe, repoints
anchored links; self-test appends to an over-limit doc and asserts the split); doc-sync rules +
subagent write into parts not the index; caller review checks index/links/size; size+link check is
the last step before commit. Docs site covers split layout everywhere. Merged to main.

v2.4.0 — oversize docs are split, not just warned about: archive closed detail first, then split
into `docs/<name>/NN-<slug>.md` behind a slim index (keystone never split). `keel-doc-size.mjs`
measures each file once and fails on missing parent↔part links; wired into doc-sync (Split stage),
generation, `/keel version`, upgrade (propose, apply on approval) and archive. Merged to main.

v2.3.0 — doc-sync role (`.claude/agents/doc-sync.md` unless a full-time doc agent exists): the
caller delegates doc sync before the completing commit, reviews the `## Report`, ≤3 feedback rounds,
leftovers → deferred items (`doc-sync.js` Sync stage; phase scripts call it). Report-back delegation
model (AGENTS.md "Delegation"); all three subagent templates carry a fixed Report block. Merged to main.

v2.2.0 — review roles are repo-local subagents (`.claude/agents/security.md`, `design.md`) unless a
full-time agent for the role exists (then it gets the skill); no orchestrator hire/spawn requests.
AGENTS.md step 9 "Review before done", evidence retention (`keel-evidence-prune.mjs`, doc-sync Prune),
`/keel upgrade` migrates 2.1 agent requests. Merged to main.

v2.1.0 — security-audit skill offer (global, ask-first, source + sha shown), permanent security and
design agents (hand to an existing one, else orchestrator request or `.claude/agents/<role>.md`),
Verify stage calls them, per-invocation update check + opt-in SessionStart hook. Merged to main.

v2.0.0 — doc format 2 (merged). Evidence ladder + deploy-state
ladder, per-file table-based ADRs (no addenda), AGENTS.md canonical keystone with byte budgets and
doc-sync auto-archive, Verify stage writing `.keel/evidence/`, ADR reservation at scope, two work
units (`/keel phase new`, `/keel change`) + `/keel closeout`, new DEPLOYMENT / CHANGELOG / SPIKE /
COST_ANALYSIS / AUDIT / FEEDBACK_ROUNDS templates, and a 1.x → 2.0 `FORMAT_MIGRATION` path in
`/keel upgrade`. Origin: retrospective across mysha, interview-strategist, ospraye, cortextOS.
