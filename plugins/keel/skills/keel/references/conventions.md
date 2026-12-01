# House style & conventions

Apply these across every generated document so the suite reads as one coherent system.

## Voice & formatting

- **Reference material, not narrative.** Terse, scannable, imperative. The reader is looking
  something up, not reading a story.
- **Tables over prose** for anything enumerable: requirements, risks, components, decisions,
  env vars, metrics. Bold headers; terse cells; full prose lives in surrounding sections.
- **One fact, one home.** State each fact in exactly one document; reference it elsewhere. Never
  copy-paste a requirement, decision, or threshold into two docs.
- **Section numbering.** Use hierarchical `§` numbering for docs that get cross-referenced by
  section (ARCHITECTURE, LLD, NFR): `## 1. …`, `### 1.2 …`. Cross-reference as `ARCHITECTURE.md §5`.
- **Active voice, present tense.** "The worker validates the URL," not "URLs will be validated."

## ID conventions

Each document **owns** an ID namespace. IDs are stable once assigned — never renumber; retire with
a tombstone if needed. Use a consistent width (zero-pad: `REQ-001`, not `REQ-1`).

| Namespace | Owner doc | Example |
|---|---|---|
| `BO-xx` | BRD | Business objective |
| `<GROUP>-xxx` | BRD | Requirement, grouped by outcome (e.g. `AUTH-001`, `SEC-003`) |
| `CON-xxx` | BRD | Constraint |
| `A-xx` | BRD | Assumption |
| `RSK-xxx` | BRD | Risk (mirrored in ARCHITECTURE accepted-risk register) |
| `F-xx` | PRD | Feature |
| `P-xx` | ARCHITECTURE | Architecture principle |
| `ADR-xxx` | `docs/adr/` | Decision record — one file per ADR: `docs/adr/ADR-xxx-<slug>.md`; `docs/adr/README.md` is the index |
| `NFR-<AREA>-xxx` | NFR | Non-functional requirement (`NFR-SEC-001`, `NFR-PERF-002`) |
| `THR-xxx` | THREAT_MODEL | Threat |
| `C0`–`C3` | ENGINEERING_DESIGN | Data classification tiers |
| `Phase 0..N` | IMPLEMENTATION_PLAN | Build phase (gated milestone) |
| `CHG-xxx` | IMPLEMENTATION_PLAN | Change — hotfix-weight work unit (no phase block, no script) |
| `PM-xxx` | RUNBOOK | Postmortem (incident record) |
| `FR-xx` | FEEDBACK_ROUNDS | Client / stakeholder feedback round |

Choose requirement group prefixes from the project's own domain (3–4 uppercase letters per outcome
area). Define them once in the BRD and reuse everywhere.

## Cross-references

- **By ID** for requirements/decisions/features: "implements `AUTH-002`", "see `ADR-014`".
- **By doc + section** for structural references: "see `ARCHITECTURE.md §6`", "`LLD.md §3`".
- **By phase** for build sequencing: "delivered in `IMPLEMENTATION_PLAN` Phase 3".
- When a topic spans abstraction levels, reference in order: BRD (*what/why*) → ARCHITECTURE
  (*how, component*) → LLD (*how, module/type*) → ADR (*why this way*) → NFR (*how verified*) →
  DEPLOYMENT (*how shipped*) → RUNBOOK (*how operated*).
- Prefer relative links so the suite is portable: `[ADR-014](./adr/ADR-014-<slug>.md)` (the index `adr/README.md` resolves number → file).

## Status markers

Use a consistent set across all docs:

- `✅` complete / accepted / done · `🔄` in progress · `⬜` not started · `⚠️` superseded /
  needs attention · `[NEEDS DECISION]` open question with options surfaced · `[ASSUMPTION]` a stated
  assumption to validate.
- Priorities: `Must` / `Should` / `Could` / `Won't` (MoSCoW) in requirement and feature tables.

## Immutability & change rules

- **Accepted records are immutable.** Once an ADR (or a numbered requirement) is accepted, don't
  edit its meaning. Supersede it: write a new ADR that references and replaces the old, and mark the
  old `⚠️ Superseded by ADR-xxx`. ADRs carry **no addenda** — see "ADR lifecycle" below.
- **Append-only registers** (risk register, decision log) grow downward; entries aren't deleted,
  they're marked resolved/retired with a date.
- **Living docs** (`AGENTS.md` current-status, `IMPLEMENTATION_PLAN` phase status, `CHANGELOG`,
  `DEPLOYMENT` deploy log, `COMMANDS`, `RUNBOOK`) are updated freely as the build progresses — that's their job.
- **Archiving relocates, never deletes.** `/keel archive` moves finished/superseded detail
  (completed phase write-ups, resolved deferred items, superseded ADR bodies, CHANGELOG overflow,
  closed postmortems) out of the living docs into `PHASE_ARCHIVE.md`, leaving a one-line summary + link behind. IDs never move; only
  the prose body of a *closed* record relocates. See `references/keel-archive-guide.md`.

## Evidence ladder

Every `✅` — on an exit gate, a phase, a deferred item, a status line — carries **the level at
which it was verified and the artefact that proves it**. "Verified" with no level is an unfinished
claim, and doc-sync treats it as a lint failure.

| Level | Meaning | Artefact that proves it |
|---|---|---|
| `code-read` | someone read the diff and it looks right | commit hash |
| `unit` | unit tests cover the logic | test file + run output / CI URL |
| `integration` | cross-module behaviour exercised against real local services | test file + run output |
| `local-browser` | driven in a browser against the local stack (`claude-in-chrome`) | transcript / screenshot path |
| `staging` | exercised on a deployed non-prod environment | env + deploy id + check performed |
| `prod-live` | observed on production, by a human or a scripted check | env + deploy id + check performed |

**Check proven to fail** is the rung every executed level (`unit` and up) stands on: a check
counts as evidence only once it has been seen to fail on broken code (the test failed before the
fix, or went red when the fix was reverted or the assertion broken). Verify records how in each
gate's `failSeen`; a standing tool gate (lint, typecheck, audit, build) says `standing tool`. A met
gate above `code-read` with no `failSeen` is `partial`. Verify runs a real check before calling
anything done; a syntax-only check, one that failed to start, or a skipped test is not a check.

Verify writes `code-read` to `staging` only; `node .keel/doc-size.mjs --evidence <record>` rejects
`prod-live` and an unproven met gate in the record Verify writes. `prod-live` comes from a deploy.

Rules: the level is the **lowest** that the claim actually rests on, never the highest available.
Evidence inherited from an earlier phase is cited as inherited (`inherited: Phase 3 integration`),
not restated as this phase's own. A gate whose mechanism is tested but whose stated outcome was
never observed is `⬜ mechanism proven, gate not verified` — not `✅`.

The Verify stage of each phase script writes `.keel/evidence/phase-N.json` (gate → level →
artefact); doc-sync **cites** that file, it does not re-run the suites.

## Deploy-state ladder

Merge is not done. Each unit of work moves through: `on-branch` → `merged` → `deployed vNN` →
`live-verified`. Data scripts run against production carry their own `run-against-prod (date)`.

The state has **one home**: `CHANGELOG.md` (per change/phase) and `DEPLOYMENT.md`'s deploy log
(per deploy). Status tables reference it; ADRs and `AGENTS.md` prose never restate it. Doc-sync
writes state-neutral wording (`gates green on phase-N-x`) so nothing needs a "now merged" flip
commit later.

**Release audience (optional).** A CHANGELOG release entry may start with
`<!-- audience: internal -->` on the line under its heading: the release changes nothing a user
of the product sees (CI, internal tooling, docs-source moves). Default is `user`. Anything that
publishes release notes to users (a release feed, a docs badge, an update notice) shows the newest
**user** release and hides or collapses internal ones; the full CHANGELOG still lists them.

## ADR lifecycle

`Proposed` (written at phase scope, before build) → `Accepted` → `Built` (build confirmed, with
deviations recorded) → `⚠️ Superseded by ADR-xxx`. The Status cell carries the lifecycle with
commit + date for each transition. ADRs written from keel 2.6 also open with a frontmatter header
(`id`, `status`, `paths`, `check`) whose `status` moves with the Status cell; ADRs written earlier
have no header and are never given one (`.claude/rules/` maps their paths instead).

- **No addenda.** The only post-acceptance edit is filling the single `Build deviation` row in
  the Consequences table. A deviation that doesn't fit one row is a new ADR that supersedes.
- **Deploy state and incidents never enter an ADR.** Deploy state → CHANGELOG / DEPLOYMENT.
  What went wrong afterwards → `RUNBOOK.md` Postmortems (`PM-xxx`), which may *cite* the ADR.
- **Open questions are not decisions.** They live in `docs/adr/README.md` "Open decisions",
  one row per *question* (not per marker location), until a human resolves them. Never invent a
  decision to close a row.
- **Deciders are tagged** `founder` / `engineering` / `legal` on every ADR and every open
  question — a founder call and an engineering call are revisited by different people.

## Two work units

| Unit | When | What it carries |
|---|---|---|
| **Phase** (`Phase N`) | a gated milestone — new capability, new boundary, launch | IMPLEMENTATION_PLAN block (goal/scope/deliverables/exit-gate table), workflow script, Verify evidence file, ADRs reserved at scope |
| **Change** (`CHG-xxx`) | hotfix, copy fix, config tweak, client-feedback item — anything that has no exit gate of its own | branch + one row in IMPLEMENTATION_PLAN "Changes" + CHANGELOG line; optional ADR |

Phases are numbered `N`, inserted as `N.1`, split as `N.1/N.2`. A Change is never promoted to a
phase for bookkeeping reasons; a phase is never demoted to a Change to skip its gates.
Every K deferred rows or N phases (project-set), a **closeout phase** clears the deferred table.

## Doc-sync gate

Doc sync after every change is enforced, not only asked for. `.keel/doc-sync-gate.mjs` checks the
commits since the trunk (on trunk: since the upstream; at a merge: the branch brought in; at a push:
the pushed trunk commits). When any commit changed code (a file outside `*.md`, `docs/`, `.keel/`,
`.claude/`), the commits from the last code commit onward must hold a doc-sync commit (subject
`docs: sync — …`, changing a `.md` file) or a CHANGELOG line tagged `[on-branch]` plus a status-row
change (AGENTS.md, CLAUDE.md or IMPLEMENTATION_PLAN). Otherwise it blocks: the Stop hook
(`keel-gates.mjs`), git `pre-merge-commit` into trunk and git `pre-push` to trunk.

The only exemption is a trailer on the code commit, kept in history:
`Keel-No-Doc-Sync: <why no status, ADR, deferred, CHANGELOG, DESIGN or COMMANDS row changes>`.
It is refused for a `feat` commit, an empty or placeholder reason (under 20 characters), and a
commit touching dependency, build, deploy, schema or migration files. Audit:
`git log --grep '^Keel-No-Doc-Sync:'`. `git --no-verify` skips git hooks; the Stop hook and
`/keel check` (`gate-missing`) still apply, and CI can run `node .keel/doc-sync-gate.mjs --base origin/main`.

## Parallel-work ID rules

Parallel worktrees + sequentially allocated IDs = collisions at Integrate. Therefore:

- **Migrations** are timestamp-named (`20260909T1530_<slug>.sql` or the tool's equivalent),
  never `0013_`.
- **ADR IDs are reserved at phase scope** by the phase script (stub files committed on the phase
  branch before tasks fan out), at the number fixed when the phase was scoped; Setup never
  recomputes it. A task that needs an unplanned ADR takes the next free number **at Integrate**,
  not in its worktree, and "next free" counts every reserved number too.
- **One file per ADR** (`docs/adr/ADR-xxx-<slug>.md`) so two ADRs never conflict in one file.
- Any registry with a uniqueness rule (tags, slugs, route names) gets a uniqueness test that runs
  at Integrate, not only in each worktree.

## Byte budgets, auto-archive & auto-split

`AGENTS.md` (and therefore `CLAUDE.md`) is loaded into every session. It has a hard budget:
**12 KB**. Every other doc has a budget too: `.keel/meta.json` `"budgets"` per file, and
`"defaultBudget"` (32 KB) for any doc not listed. `node .keel/doc-size.mjs` measures them — each
file once; a split doc's index and each part separately, against the parent's budget.

On a breach doc-sync acts, it does not just warn: archivable docs relocate closed detail to
`PHASE_ARCHIVE.md` first (`docs: auto-archive — …`); anything still over is **split** into a
sibling folder (`docs/DESIGN.md` → `docs/design/NN-<slug>.md`) behind a slim index that links every
part, each part linking back (`docs: split …`). The keystone is never split — if archiving cannot
bring it under, doc-sync **moves whole sections out** to `docs/agents/NN-<slug>.md` (linked from a
`## Parts` table in the keystone, each linking back) — never compresses wording to fit. A part not
linked from its parent, or with no link back, fails the check. Mechanics:
`references/keel-archive-guide.md` "Splitting an oversize doc".

**One verdict per doc (2.4.2).** The checker prints `ok` / `waived` / `archive` / `split` /
`manual` with the reason for every doc it measures:

| Doc kind | Rule |
|---|---|
| Archive (`*ARCHIVE*`, `LEGACY_*`, anything under `archive/`, or listed in meta `"archives"`) | `ok` always — append-only history, never budgeted, `--split` refuses it |
| Keystone (`AGENTS.md`, `CLAUDE.md`) | never split; over → `archive`, then move sections out (above). Under 2% headroom → `ok` with "tight" |
| ADR index (`docs/adr/README.md`) | budget = the larger of its `budgets` entry and 320 B per `ADR-*.md` file (an index must list every ADR; the reason says when the count overrides the entry); still over → `manual`, never split |
| Plan / changelog / runbook / deployment | over → `archive` first; `split` only on the re-check after archiving (`--after-archive`) |
| Generated file (header says auto-generated / do not edit) | over → `manual` (a split would be overwritten) |
| No `##`/`###` headings, or an index whose Parts table alone is too big | over → `manual` |
| Anything else | over → `split` |
| Any doc with a waiver | over → `waived` (see below) |

A folder beside a doc is a split only if the doc has a `## Parts` heading; a redirect stub
(`# ADR.md → moved`) and the per-file ADR directory are never split parents. Nested docs are
checked too (`docs/adr/README.md` → `docs/adr/readme/`). Each file is measured once.

**Cutting (2.4.3).** `--split` cuts at the shallowest heading level that gives enough pieces
(`##` down to `######`), else the biggest table by rows (header repeated in each part; new rows go
to the last part). One run recurses until every new part — and a cut part's remainder — fits.
A cut part's new pieces are sub-parts named after it (`07` → `07a`, `07b`; `07a` → `07aa`), so
file order and the Parts table keep section order. Inbound `NAME.md#anchor` references are
repointed — markdown links and backticked `` `docs/NAME.md#anchor` `` pointers alike — **except in
ADR files, which are immutable after acceptance**: those keep their old anchor and the index gains
a `## Moved sections` table (old anchor → new place). Writers find a section's file with
`node .keel/doc-size.mjs --where <doc> "<section>"`. Links count inline and reference-style, file-relative and
repo-absolute (`/docs/x.md`); external URLs are ignored.

**Waivers.** A doc the user accepts over budget is recorded in `.keel/meta.json`:
`"waivers": { "docs/X.md": { "reason": "…", "reviewed": "YYYY-MM-DD", "max": 196608 } }` (`max`
optional: past it the waiver stops applying). A waiver older than `"waiverReviewDays"` (default 90)
still waives but prints "review due". Only the user grants a waiver — never doc-sync or a
subagent. The 2.0–2.4.1 `"budgetExceptions"` strings are read as unreviewed waivers until
`/keel upgrade` moves them.

## Evidence retention

Review runs (security, design) are the only part of `.keel/evidence/` that grows without bound.
Layout: `.keel/evidence/<role>/<branch with / as __>/<YYYY-MM-DD-HHMM>/`; the security coverage
ledger lives at `.keel/evidence/security/ledger/`.

- **Keep** the newest `keepRunsPerBranch` runs per branch (default 3).
- **Prune** a branch's whole run folder once the branch is merged into `main` (or deleted) and its
  newest run is older than `pruneMergedAfterDays` (default 30).
- **Never delete** the gate records (`.keel/evidence/*.json`), the `phase-N/` / `chg-xxx/` artefact
  folders the exit gates cite, or any `ledger/` (the next security run reuses it).
- Tune both numbers in `.keel/meta.json` `evidenceRetention`. Mechanism:
  `node .keel/prune-evidence.mjs` (dry run) → `--apply` → commit `chore: prune review evidence`.
- **Owner:** the project's doc/architect agent, as the last step of doc-sync at phase close-out;
  if the project has none, whoever runs doc-sync on merge (the dev agent, as caller of the
  doc-sync subagent — doc-sync.js's Prune stage). Git history keeps
  everything pruned.

## Docs under test

A README or usage doc that a phase or change delivers keeps its checkable statements under test, so
a wrong one fails Verify instead of waiting for a reader (2.6.3; execution tier: no record document
changes).

- **Examples.** Each code example lives in `examples/<name>.<ext>` and states its expected output
  (a trailing comment or an `examples/<name>.out` file). The README copies it word for word under
  `<!-- keel:example examples/<name>.<ext> -->`. One test (`examples.test.*`, in the project's own
  runner) runs every example and compares its output.
- **Error tables.** A table of error codes (code · when or meaning) carries
  `<!-- keel:asserts <test file> -->` on the line above its header. That test file triggers each
  row's code, on that row's method and in that row's situation.
- Change the example file or the test first, then copy it into the README. A README statement
  with no example or test behind it is a claim at `code-read` level at best.
- `node .keel/check.mjs` reports a runnable block or an error table with no marker as
  `docs-untested` (projects on 2.6.3, or with a marker).

## Negative results are recorded

"Confirmed not a bug", "re-benchmarked, still deferred", "investigated, no change needed" each get
a row (deferred-items note, Changes row, or postmortem) — a future session must not redo the
investigation because the last one left no trace.

## AGENTS.md is canonical

`AGENTS.md` is the keystone index (cross-tool standard). `CLAUDE.md` is one line — `@AGENTS.md`
— plus Claude-only lines (workflow tooling, review roles, a one-line UI-skills pointer). Never
maintain two copies.

## Placement rule (one home per instruction)

Every instruction Keel generates has exactly one home. The other places point to it, never copy it.

| Kind of instruction | Home | Example |
|---|---|---|
| A fact or one-line rule every session needs | Keystone (`AGENTS.md`; `CLAUDE.md` for Claude-only tooling) | "Never commit to `main`." · the hard-invariants table |
| A rule for one area of the code | Path-scoped rules file (`.claude/rules/<area>.md`, `paths:` frontmatter) pointing to its ADR/NFR | "Payments code: ADR-007." |
| A gate a machine can check | Hook or script (`.claude/hooks/`, `.keel/*.mjs`, the workflow scripts) | split-link check in the `keel-gates` Stop hook |
| Reasoning, options, rationale, full command maps | Record document (ADR, ENGINEERING_DESIGN, DESIGN, NFR, …) | DESIGN.md §12 impeccable lifecycle |
| How a procedure runs, step by step | Script or its README (`.claude/workflows/`), with the rules in IMPLEMENTATION_PLAN "Standing rules" | doc-sync delegate ⇄ review loop |

Tests for a line in the keystone: would an agent act wrongly in *any* session without it? If not,
it belongs in its home and the keystone gets a pointer at most. Can a script check it? Then the
script is its home and the prose rule shrinks to a pointer. Moving text keeps it word for word:
the home must already hold it (or receive it verbatim) before the keystone line is cut.

## Traceability checklist (run before handoff)

- [ ] Every requirement has a unique ID and at least one downstream reference (feature, component,
      or phase).
- [ ] Every ADR has context, options, decision, consequences, and a revisit trigger.
- [ ] Every NFR has a target *and* a verification method.
- [ ] Every cross-reference resolves to a real ID / section / file.
- [ ] `CLAUDE.md`'s document map lists exactly the files that exist on disk — no more, no less.
- [ ] No two documents state the same fact (one is the home; the rest reference it).
- [ ] Every `[NEEDS DECISION]` is surfaced in the handoff summary and has a row in
      `docs/adr/README.md` "Open decisions" (one per question, with locations and decider tag).
- [ ] Every `✅` states an evidence level and an artefact; no gate is `✅` on inherited evidence alone.
- [ ] No ADR carries an addendum; deploy state and incidents live in CHANGELOG / DEPLOYMENT / RUNBOOK.
- [ ] `AGENTS.md` is under its byte budget; `CLAUDE.md` is `@AGENTS.md` + Claude-only sections.

## Honesty rules for generation

- Do **not** invent specifics the interview didn't establish (numbers, SLAs, vendor names, scale
  figures). Use `[NEEDS DECISION]` / `[ASSUMPTION]` markers instead.
- If a section would be empty because the project doesn't warrant it, omit the section (and the
  doc) rather than padding it.
- If the interview revealed a contradiction or a risk, it belongs in the docs (risk register,
  open decision) — not smoothed over.
