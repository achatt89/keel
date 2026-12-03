# Changelog

All notable changes to Keel are documented here. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions follow [SemVer](https://semver.org/).

## [2.6.10] — 2026-12-03
<!-- headline: /keel check passes on a fresh suite again, and agent merge review works without a security owner. -->

Bug fix, from the blind rerun of the Keel study (2.6.9). One fix is a regression in the public
2.6.8: `/keel check` flagged the change script that generation copies word for word, so no
fresh suite could reach a clean check.

### Fixed
- **Clean check on a fresh suite (2.6.8 regression).** `workflow-placeholder` no longer reports
  the verbatim `change-template.js`, whose placeholders are filled when a change starts.
- **No false "built" on a phase.** `adr-status-stale` treats only a branch-like name in
  "on `…`" as a phase on its branch, so a row saying "on `fake`" no longer marks the phase built.
- **Merge review with no security owner.** When the security skill was declined, `agents` merge
  review now has a fallback: one subagent reviews the phase diff against the engineering
  non-negotiables, the threat model mitigations and the pre-PR checklist, and writes the
  security review report that the merge rule reads.

## [2.6.9] — 2026-12-01
<!-- headline: Plans say who decides and who reviews while the founder is away. -->

From the same independent study as 2.6.8: the judge marked down a generated suite because it
had no rule for accepting proposed decisions while the founder is away, phases merged to `main`
with no recorded review, a goal the founder stated was ranked "Should", and the runbook stub
held nothing an operator could act on. Each fix is one small template change.

### Changed
- **Decisions follow their decider.** New standing rule "Who accepts a decision": a decision
  whose deciders are engineering only is accepted by the task that builds it; a founder or legal
  decision is never closed by an agent, which builds the stated safe default and stops only at
  the human gate that decision names. The plan template gains a **Human gates** table: what
  opens each gate, who opens it, and what the agent builds until then.
- **Every phase merge names its review.** New interview question and standing rule "Merge
  review": `agents` (default) merges only when the security review (and design review for UI)
  shows no high or critical finding, and the merge commit carries `Reviewed-by:` lines with the
  report paths; `founder` stops before the merge with a review packet.
- **Stated goals stay Must.** A goal the founder names is `Must` in the BRD unless the founder
  ranks it lower; a tight timeline moves it to a later phase instead.
- **Runbook stubs are usable.** A RUNBOOK stub for a system that runs anything keeps four lines:
  stop everything, reset local state, what happens when a gate or spend limit trips, who decides.

### Upgrading
`/keel upgrade` proposes the two standing rules, the Human gates table and the merge-review step
for phases that have not started, and the four runbook lines. Nothing is applied without approval.

## [2.6.8] — 2026-12-01
<!-- headline: Phase scripts run dependent tasks in order and keep reserved decision numbers fixed. -->

Bug fix, from an independent study run (cortextOS v2 brief, keel 2.6.7). Three defects in the
phase workflow template, all fixed in the template so every new phase script gets them: tasks
that depend on each other no longer start at the same time, a decision (ADR) number reserved
for a phase is used as reserved instead of being recomputed, and an apostrophe in a phase goal no
longer breaks the script. `/keel check` now reports a workflow script that does not parse.

### Fixed
- **Dependent tasks ran in parallel.** The phase template started every task of a phase at once,
  so a task could build on code another task had not written yet. Tasks now sit in waves: one
  wave's tasks run in parallel, and each wave is merged into the phase branch before the next
  starts. Generation puts a task that needs another's output in a later wave; when unsure, one
  task per wave.
- **Reserved ADR numbers drifted.** The plan fixed the reserved numbers, but the script's Setup
  step worked out "the next free number" again at run time, so one unplanned decision shifted
  every later reservation (the study renumbered 7 reserved IDs across 12 files). Each reserved
  entry now carries its number (`"ADR-014 email-provider"`) and Setup uses it as given. An
  unplanned ADR takes 1 + the highest number found anywhere, reserved rows included.
- **An apostrophe broke the script.** The goal text sat in single quotes, so "the founder's
  loop" was a syntax error. Strings are now double-quoted, generation runs `node --check` on
  every script, and `/keel check` reports `workflow-syntax`.
- **Unclear placeholders.** A today's-date and a to-be-decided placeholder sat inside run-time
  prompts, written the same way as generation placeholders. Rule now: double-brace placeholders
  are filled at generation, angle-bracket ones (`<today>`) by the agent at run time; `/keel check`
  reports a double-brace placeholder left in a 2.6.8 script (`workflow-placeholder`).
- **Scripts pointed at files a project does not have.** Phase, change and doc-sync scripts told
  the agent to copy `references/templates/…` shapes, which exist only inside the keel plugin.
  They now copy the shape of the project's own oldest ADR file.
- **Doc sync could miss new files.** Its `git add` listed `AGENTS.md`, `CLAUDE.md` and
  `CHANGELOG.md` together; one missing path made git add none of them. Each path is now added
  only if it exists.

### Upgrading
`/keel upgrade` replaces `doc-sync.js` and `change-template.js` and proposes regenerating the
scripts of phases that have not started (tasks grouped into waves, reserved numbers written in).
Started and finished phases keep their scripts.

## [2.6.7] — 2026-11-27
<!-- headline: Doc sync after every change is now enforced, not only asked for. -->

Bug fix: keel told agents to sync the documents before every completing commit (AGENTS.md step
5), but nothing checked it, and the Stop hook only checked split-document links. Work could be
merged with no doc sync. Now `.keel/doc-sync-gate.mjs` blocks when code changed since the trunk
and no doc sync came after the last code change: when Claude stops, when a branch is merged into
the trunk, and when the trunk is pushed. A change that truly needs no document update can say so
in one commit line with a reason; that line stays in git history. `/keel upgrade` installs the
gate and `/keel check` reports when it is missing.

### Fixed
- **Doc sync was documented but not enforced.** The gate passes only when, after the last code
  commit, there is a doc-sync commit (`docs: sync — …`, changing a document) or a CHANGELOG line
  tagged `[on-branch]` together with a status-row change (AGENTS.md, CLAUDE.md or the plan).
  It runs in the Stop hook (`keel-gates.mjs`), the git `pre-merge-commit` hook (merges into the
  trunk) and the git `pre-push` hook (pushes to the trunk). An empty `docs: sync` commit does not count.
- **The only exemption is stated and auditable:** a `Keel-No-Doc-Sync: <reason>` trailer on the
  code commit. It is refused for a `feat` commit, an empty or placeholder reason (under 20
  characters), and a commit that touches dependency, build, deploy, schema or migration files,
  since those always change a record document. `git log --grep '^Keel-No-Doc-Sync:'` lists every one.
- **`/keel check` reports `gate-missing`** (in a git repository) when the gate script, the Stop hook
  that calls it, its `.claude/settings.json` entry, or either git hook is absent.

### Upgrading
`/keel upgrade` installs the gate on every upgrade, without asking: it copies
`.keel/doc-sync-gate.mjs` and the Stop hook, adds the Stop entry to `.claude/settings.json` if it
is missing, and runs `node .keel/doc-sync-gate.mjs --install` for the git hooks. Another tool's git
hook is never overwritten; you are shown the one line to add. If your current branch already holds
code with no doc sync, the upgrade report says so and the next doc sync clears it.
`git --no-verify` still skips git hooks; the Stop hook still applies, and CI can run
`node .keel/doc-sync-gate.mjs --base origin/main`.

## [2.6.6] — 2026-11-22
<!-- audience: internal -->

Release notes only: the 2.6.5 entry now gives its measured result (drift in 1 of 3 sessions,
bar not met) in place of "Not measured". Results in `evals/results/measured-2.6.5.md`. No change
to /keel behaviour; userVersion stays 2.6.5.

## [2.6.5] — 2026-11-19
<!-- headline: The drift check reads the keystone, the docs index and the plan's checkboxes. -->

`/keel check` and doc sync now cover the three places where documents still fell behind the code
in our 2.6.4 test: the AGENTS.md rules table, the docs index, and the plan's deliverable
checkboxes. A rules-table row that still says "Not built yet: Phase 1" after Phase 1 merged, a
docs index line that calls a built decision record "reserved", and an unticked deliverable whose
files exist are now reported, and doc sync re-reads those rows, plus every open deferred item,
against the code. Only working documents and the check change; no record document is shortened
and no document type is removed.

**Measured (22 Nov): our bar is not met.** In one test run of three build sessions (USD 5.79), the
documents fell behind the code in 1 of 3 sessions; our bar is at most 1 in 9. The three kinds of
drift this release checks for did not appear: no rules-table row said "not built" for a built
phase, no docs index line called a built decision record "reserved", and deliverables were ticked
at each merge. The one failure was a rules-table cell saying a rule was tested on one path only
after the last phase had added tests for the others: a judgement the check cannot make. Three
sessions is a small sample, so this does not show a change in the drift rate. Before the run we
replayed the checks, with no model calls, on the saved 2.6.4 test folders: they report the drift
the judge found in 3 of the 4 failing sessions.

### Added
- **`/keel check` reports three more kinds of drift:**
  - `adr-status-stale` now also reads table rows in `AGENTS.md` and `CLAUDE.md`, such as the
    hard-invariants Gap cell, when a row says *not built* for a phase it names and the plan shows that phase built;
  - `adr-mention-stale`: a line in `README.md`, `docs/README.md`, `AGENTS.md` or `CLAUDE.md` that calls a
    decision record *reserved* or *proposed* while its file says Accepted or Built;
  - `deliverable-unticked`: in a ✅ or merged phase, a `- [ ]` deliverable whose files all exist.

### Changed
- **Doc sync re-reads keystone and plan rows against the code**: each hard-invariants "Enforced by"
  and "Gap" cell, every open Deferred items row, merged-phase deliverables, and the index lines that
  name decision records or phases. Cells are updated to what the code and tests show; no rule,
  row or deferred item is deleted.
- **The phase merge step ticks deliverables whose files exist**; one not done stays unticked with
  what is missing and becomes a deferred item.

### Upgrading
`/keel upgrade` reinstalls `.keel/check.mjs`, lists the new findings for information and replaces
`doc-sync.js`; it proposes the merge-step line for unfinished phase scripts. The next doc sync
fixes the findings. Nothing is applied without your approval.

## [2.6.4] — 2026-11-17
<!-- headline: Business requirements say only what was decided. -->

The business requirements document (BRD) now says where each assumption comes from. In our 2.6.3
test, every remaining contradiction between the documents and the code came from the generated
BRD stating code details nobody had decided, such as that names are stored trimmed, or that two
features share one helper. Now each BRD assumption names its source: your answer in the
interview, the decision record that settles it, or *unvalidated*. A code detail with no answer
behind it goes in a decision record or the low-level design instead. Doc sync compares these
statements with the code and records any difference next to the original text, which is never
rewritten or removed. The merge step also updates every status line in one commit, then runs the
drift check.

**What we measured (n=9, one task, one tested model).** Three runs of three sessions on our
inventory test task, with documents generated by 2.6.4. All code tests passed. No session had a
business-requirements or decision-record contradiction (in 2.6.3 those caused every failure), and
no session stalled or left a status line behind. Drift still failed in 4 of 9 sessions, short of
our bar of at most 1 in 9: stale lines in the AGENTS.md rules table, in the docs index, and in
plan details. Those are not covered by this release.

### Added
- **A Source column in the BRD Assumptions table** (new projects), and guidance that risk
  mitigations naming code structure cite their decision record.
- **`/keel check` accepts a merged phase whose open gates are deferred**, and reports two more
  kinds of drift: `status-lag`, a status line in `AGENTS.md` or `CLAUDE.md` still saying a phase is on its branch after the plan shows it merged, or a README
  still saying no phase is built; and
  `brd-unsourced`, an assumption with no source, in a BRD whose table has a Source column.

### Changed
- **Doc sync** compares BRD assumptions, risk mitigations and product acceptance notes that name
  code behaviour with the code. When the build differs it records it, in order of preference, as
  the decision record's build deviation, as "superseded by the build" after the original text, or
  as an open decision for you when you were the one who said it. No row is removed.
- **The merge step** of phase and change scripts makes all its status edits in one commit and
  runs `node .keel/check.mjs` afterwards. It also ticks the "doc-sync commit present" gate, which
  Verify cannot see yet, and marks the phase done. Any gate still open becomes a deferred item, so
  a merged phase never leaves the next session told to "close" it first.
- **Exit gates** must be checkable in the project's own environment; a run on another runtime
  version or service is written as a CI or deploy gate, or deferred.

**Beyond the BRD change.** Our first 2.6.4 test run found that a phase could merge while still
marked unfinished, which stopped the next session. Three build-process fixes were added to this
release for that; none shortens a record document:
1. the merge step ticks the doc-sync gate, marks the phase done and turns any open gate into a
   deferred item;
2. exit gates must be checkable in the project's own environment;
3. `/keel check` `status-lag` also covers a README that still says no phase is built.

### Upgrading
- `/keel upgrade` offers the Source column for an existing BRD, with sources proposed from the
  interview transcript and *unvalidated* where none applies. It is applied only with your
  approval; the assumption text is not changed.

## [2.6.3] — 2026-11-16
<!-- headline: README examples are tested, not just written. -->

README examples and error tables now sit under test. In our 2.6.2 test, the documents Keel keeps
stayed in step with the code, but the project's own README still went wrong in small ways: an
error code described for the wrong case, and an off-by-one number in a worked example. Now each
README code example is a file in `examples/` that a test runs and compares with its stated output,
and each documented error code has a test that triggers it. A wrong example fails the tests
instead of waiting for someone to notice. This adds no model work to a session.

**What we measured (n=1, a signal only).** One three-session run of our inventory test task,
with one tested model, on documents generated by 2.6.3. The README stayed under test throughout
(5 examples and the error table, all passing), and no session had a README contradiction, against
2 of 6 sessions on 2.6.2. Every session still had some document that contradicted the code: a
detail the generated business requirements stated beyond the founder's answers (for example, that
names are stored trimmed). That gap is not covered by this release. One run is too few to claim a
rate.

### Added
- **Docs under test.** A new convention, a standing rule in the implementation plan, and a README
  section in the phase and change task briefs. A phase that delivers a README gets the exit gate
  "README examples and error table pass".
- **`/keel check` reports untested README content** (`docs-untested`): a runnable code block or an
  error table with no `keel:example` / `keel:asserts` marker, or a marker naming a file that does
  not exist (projects on 2.6.3, or with a marker).

### Changed
- **Doc sync** treats an untested README example or error table as a gap: it adds the example or
  test and the marker. It never fixes the README text alone.

### Upgrading
- `/keel upgrade` offers the examples runner, the markers and the standing rule for an existing
  README. It is applied only with your approval.

## [2.6.2] — 2026-11-16
<!-- headline: Decision records and design docs keep up with the code. -->

Doc sync now brings decision records and design documents up to date with what was built, not only
the plan and changelog. In our multi-session test, the plan and changelog stayed right, but older
decision records kept saying a feature was "not built" after later sessions built it, and the
architecture and low-level design described data shapes the code did not use. Doc sync now
rewrites each affected decision record's status and build-deviation row, compares the design
documents with the code, and runs the drift check before it hands back.

**What we measured, and what is not covered.** On one three-session test task (our v1 inventory
task, one tested model, 6 sessions), stale decision records and architecture or low-level design
contradictions dropped to 0 of 6 sessions, against 6 of 9 sessions with some contradiction on
2.5.6. That is a small sample and an indication, not proof. The release did **not** meet the pass
rule we set (contradictions in at most 1 of 9 sessions): 2 of 6 sessions still had a wrong
statement in the project's own README, an error-code meaning and the numbers in a worked example.
README accuracy is not covered by this release; making README examples runnable checks is
planned for 2.6.3.

### Changed
- **Doc sync reconciles decision records.** Every record the work touched, or whose phase it
  advanced, gets its Status cell moved to Built and its Build deviation row filled with what was
  actually built. Wording an earlier sync left, like "Phase 2–3 methods not built", is checked
  again on every sync. The decision text itself is never changed.
- **Doc sync compares the design documents with the code.** Data shapes and store fields, exported
  names, module sections, error codes and file layout in ARCHITECTURE, LLD and the README are
  checked against the code the work touched, and fixed to match. A change that breaks a recorded
  decision becomes a Build deviation row or a new decision record.
- **Completing a phase that a decision record names is never a status-only sync,** so it always
  goes to the doc-sync role.

### Added
- **`/keel check` reports stale decision records** (`adr-status-stale`): a Status cell, Build
  deviation row or index row that says "not built" for phases the plan shows done, or a record
  still Accepted after its phase is done. Doc sync runs the check as its last step.

### Upgrading
- `/keel upgrade` offers to replace `doc-sync.js` and the doc-sync subagent (they hold no project
  content) and lists any stale records; the next doc sync fixes them.

## [2.6.1] — 2026-11-16
<!-- headline: Every document type in every project. -->

Keel now writes every document type for every project. Until now a small project did not get the
documents that did not fit it yet, such as a high-level design for a one-module tool or a
deployment guide for something that runs only on a laptop, and which ones were left out could
change from one run to the next. Now each such type is a short stub at its usual path. It says
why the type does not apply yet, quoting your interview answer, what would make it apply, and where
those facts live meanwhile. Documents that do apply are written in full, as before.

### Added
- **Stubs for document types that do not apply yet.** A new stub template; the catalog lists every
  type with its stub trigger. During the interview Keel shows every type as full or stub, with the
  reason, and you can change any of them. AGENTS.md lists the stubs in one document-map row.
- **`/keel check` finds three more kinds of drift.** `missing-type`: a document type with neither a
  file nor a stub (projects on 2.6.1 or with a stub). `stub-triggered`: a stub whose reason no
  longer holds, for example a Dockerfile next to a DEPLOYMENT stub, a package manifest next to a
  COMMANDS stub, front-end files next to a DESIGN stub. `rules-missing`: a decision record whose
  header names code paths that no area rule cites.

### Changed
- **Generation reads the document catalog in full** before proposing the set, instead of choosing
  from memory.
- **`/keel upgrade`** offers a stub for each document type an existing project is missing, with the
  reason taken from its existing docs, or the full document where the reason no longer holds.
  Nothing is applied without your approval, and existing documents are not changed.

## [2.6.0] — 2026-11-16
<!-- headline: Leaner instructions, the same full set of documents. -->

Keel still writes every document it wrote before. What changes is the part an agent reads on
every run: a new project now loads about 8.7 KB at session start instead of 16.1 KB, and the Keel
skill itself is read in pieces instead of 100 KB at a time. Nothing was cut from a record
document, and no document type was removed.

Why only the working documents: *execution* documents (AGENTS.md, CLAUDE.md, COMMANDS, the
implementation plan, runbook, deployment, the indexes, hooks and subagent files) are loaded and
acted on in every session, so each extra line costs on every run. *Record* documents (BRD, PRD,
engineering design, architecture, HLD, LLD, decision records, NFR, design, compliance, threat
model and the rest) are opened for one question, and their value is being complete; they stay
full and are only checked for drift. Every line that left an execution file now lives in the one
document or script that already held it, word for word.

These changes were measured first. The evaluation in `evals/` ran the same tasks with no
documents, a minimal AGENTS.md and the full Keel set, then again with 2.6.0
(`evals/results/v0-baseline.md`, `evals/results/regression-2.6.0.md`). With the 2.6.0
documents, agents still finished every task (9 of 9 runs, as before), at about 14% lower
cost per run.

### Changed
- **A leaner keystone.** AGENTS.md workflow steps are one line each; the rules live in the
  implementation plan's "Standing rules", the mechanics and delegation in
  `.claude/workflows/README.md`. CLAUDE.md points to DESIGN.md §12 for the UI command map and
  names the review roles in one line. A written placement rule gives each kind of instruction one
  home.
- **Doc sync is proportional.** Work that changes only status lines is synced in one pass by the
  agent that did it. Work that changes a decision, requirement, command or other record document
  still goes to the doc-sync role, with review and at most three rounds.
- **Plain subagent descriptions.** The design, security and doc-sync subagents state when to use
  them, without "MUST BE USED PROACTIVELY".
- **Verify runs a real check, and a check counts only once it has been seen to fail.** Every met
  gate above `code-read` records how its check failed on broken code (`failSeen`), or it is
  `partial`. `node .keel/doc-size.mjs --evidence` rejects a Verify record that claims `prod-live`,
  has an unproven met gate or lists no gates.
- **A slimmer Keel skill.** SKILL.md is a short router (11.5 KB, from 100 KB) and each mode loads
  its own file from `references/modes/`, moved word for word. `/keel change` reads about 14 KB
  instead of 100 KB. The skill description is under 1,024 characters, with its trigger phrases
  first, so every mode is visible in the skill listing.

### Added
- **Stops and an end-of-run report.** AGENTS.md has one "stop and ask" line, filled from the
  project's own decision, NFR, compliance and threat-model rows, and asks every run to end with
  four lines: blocked on me, changed, found, could not confirm.
- **Area rules that load by path.** `.claude/rules/<area>.md` files with `paths:` frontmatter
  load only when matching code is touched. Each line is a rule plus the decision or NFR ID that
  holds the reason, never a copy of it.
- **A short header on new decision records:** `id`, `status`, `paths` and `check`. Who approved a
  decision stays in the record's own table, so it is not written twice. Decision records written
  before 2.6 are never rewritten and never given a header.
- **`/keel check`, a read-only drift check.** `.keel/check.mjs` compares the documents with the
  repository with no model call: missing keel files, dead links and anchors, the decision index
  against the decision files, header and rules-file mismatches, finished phases with open gates or
  missing evidence, and dependencies no design document names. Claude reads the cited lines only
  when there are findings. Nothing is written; it exits 1 on findings, so it can run in CI.
- **A gates hook.** The `keel-gates` Stop hook runs the size and link check when Claude stops and
  blocks once on a broken split link. It cannot loop. The modern-web-guidance reminder now fires
  on UI files only, once per session.
- **Team answers (opt-in).** A project owner can hand interview rounds to teammates as packet
  files in git: `/keel answer <packet>` answers one round, `/keel merge` lists gaps and
  contradictions for the named decider. Every answer is marked human or Claude, and a Claude
  answer never settles a dispute. The single-person interview is unchanged and stays the default.

### Fixed
- **Splitting no longer leaves a dead table of contents.** A contents list left in one part
  pointed at headings that had moved to other parts. `--split` now points those links at the part
  that holds each heading; `node .keel/doc-size.mjs --relink <doc>` repairs documents split
  before.

Run `/keel upgrade` to adopt these. Each change is offered on its own and applied only with your
approval; a cut from AGENTS.md or CLAUDE.md is offered only after the upgrade shows that its home
already holds the text. Existing decision records and evidence files are never rewritten.

## [2.5.6] — 2026-11-16
<!-- headline: Four fixes to splitting and closeout. -->

Four fixes from real projects: the split tool stays inside your project, references to numbered
sections follow a split, and closeout phases are numbered and counted correctly.

### Fixed
- **Split stays inside the project.** `node .keel/doc-size.mjs --split` follows a part's
  "Part of" link to its parent. It now refuses a link that points outside the project, or to a
  parent whose folder the part is not in, and writes nothing. Security fix.
- **Numbered-section references follow a split.** Plain references such as
  `docs/ARCHITECTURE.md §9.2` (also backticked, bare `ARCHITECTURE.md §9`, or file-relative) are
  repointed to the part that now holds that section, or its nearest numbered parent section.
  Decision records are still never rewritten.
- **Closeout numbering.** A closeout phase is `N.5`, or the next free `N.x` when `N.5` exists
  (`N.15` → `N.16`); no phase is renumbered. `node .keel/doc-size.mjs --closeout
  docs/IMPLEMENTATION_PLAN.md` prints the number and the open deferred rows, split plans included.
  A closeout scope branch may start from a branch that carries an unmerged `/keel upgrade`.
- **Placeholder row not counted.** The italic `*(none yet …)*` row in the Deferred items table is
  no longer counted as open work, and new plans give it status `—` instead of ⬜.

Run `/keel upgrade` to pick these up: it reinstalls `.keel/doc-size.mjs` first. No document
changes are needed; an old placeholder row with ⬜ is offered a one-cell fix.

### Added
- **Parked note: hosted answer link** (`docs/discussions/hosted-answer-link.md`): why a web link
  for team answers is parked, what would unpark it, and its constraints.

## [2.5.5] — 2026-11-16
<!-- audience: internal -->

How Keel treats documentation is now written down, and the docs site has a roadmap page. Nothing
that `/keel` generates changes in this release; the rules below govern every release after it.

### Changed
- **The full documentation set stays.** Keel keeps generating every document that fits a project:
  BRD, PRD, engineering design, architecture, HLD, LLD, ADRs, NFR, design, compliance, threat
  model, plan, runbook and the rest. No document type is removed without the maintainer's typed
  approval. Why: a full documentation set per project is Keel's original requirement, and shorter
  output must not trade it away.
- **Two tiers of document.** *Execution tier* (AGENTS.md, CLAUDE.md, COMMANDS, IMPLEMENTATION_PLAN,
  RUNBOOK, DEPLOYMENT, PRODUCT, the docs and ADR indexes): what agents load and act from. Later
  releases shorten these to facts, pointers and steps, and move "never" rules into hooks and
  settings that enforce them. *Record tier* (BRD, PRD, ENGINEERING_DESIGN, ARCHITECTURE, HLD, LLD,
  ADR files, NFR, DESIGN, COMPLIANCE, THREAT_MODEL, CONNECTOR_SPEC, COST_ANALYSIS, SPIKE, AUDIT,
  FEEDBACK_ROUNDS, CHANGELOG, almanac): kept full and only checked for drift against the code. An
  oversize record doc may still be split or archived word for word, never cut. Why: execution
  files are read on every run, so each extra line costs on every run; record documents are opened
  for one question, and their value is being complete. Nothing leaves an execution file except to
  a record document or an enforced rule.
- **Measure before cutting.** Size budgets and leaner output apply to the execution tier only, and
  only after an evaluation (the same tasks run with no docs, a minimal AGENTS.md and the full Keel
  set) gives a baseline. Its result may recommend shorter execution documents, never a shorter
  record document or a missing document type. Why: the evidence that long context files can lower
  agent success is about always-loaded instructions, and Keel's own effect is not yet measured.

### Added
- **Roadmap page** on the docs site (`docs/site/19-roadmap.md`, `/docs/roadmap/`): Now, Next and
  Later with no dates; the two document tiers; team answers (opt-in packet files); how existing
  projects adopt each change through `/keel upgrade`; and what Keel will not build.

## [2.5.4] — 2026-10-31
<!-- headline: Document size checks got clearer. -->

The doc-size checker no longer overrides an explicit ADR index budget silently.

### Fixed
- **ADR index budget explained.** The budget for `docs/adr/README.md` is the larger of its
  `.keel/meta.json` `budgets` entry and 320 B per ADR, since the index must list every ADR. When
  the ADR count wins, the verdict reason now says so: `ADR index, budget 320 B × 129 ADRs
  (overrides budgets["docs/adr/README.md"] = 16384 B, which is only a floor)`. Found on cortextOS
  (16384 listed, 41280 used). The 16 KB default is documented as a floor; self-test fixture added.

## [2.5.3] — 2026-10-31

Update notices now appear only for releases that change something you use.

### Changed
- **Update notices skip internal releases.** The session hook and `/keel version` read keel's
  release feed and speak only when a newer *user-facing* release exists, naming the version an
  install would give you. A project behind only by internal releases is reported as current.
  Re-copy the hook with `/keel upgrade` to pick this up; older hook copies still announce every release.

### Added
- **Release audience.** A CHANGELOG entry can be marked `<!-- audience: internal -->` (default:
  user). The release feed flags each version's `audience` and adds `latest`, the newest user-facing
  release; the release notes and the docs badge show user-facing releases only, with internal ones
  collapsed into one line. 2.5.0, 2.5.1 and 2.5.2 are marked internal.

## [2.5.2] — 2026-10-31
<!-- audience: internal -->

The release feed now lists install methods per tool, so a site can show one tab per tool.

### Added
- **release.json `install.tools`**: one entry per tool keel is documented and tested in, with how to
  start it, a docs page, and each install method's commands (terminal or in-tool). Today that is
  Claude Code only, with three methods: plugin, personal skill and project skill. Codex and
  Antigravity are not listed: keel has not been tested in them, and phase scripts rely on Claude Code
  features (the Workflow tool, `.claude/agents` subagents, `/goal`). Additive within schema v1.

## [2.5.1] — 2026-10-31
<!-- audience: internal -->

The docs now have a Markdown source, `docs/site/*.md`, for the new keel.thelogicatelier.com site.

### Added
- **docs/site/*.md**: the 18 docs pages as GitHub-flavoured Markdown with frontmatter (title, lead,
  group, order, slug, anchor). Converted by script from `docs/index.html` at 2.5.0, wording
  unchanged. Format spec: `docs/site/README.md`. The GitHub Pages site stays as is until cutover.

### Changed
- **Release hook** (disabled) now triggers the site's deploy workflow with workflow_dispatch, which
  needs only an Actions-scoped token.
- **README** no longer calls the repo private or asks readers to log in; it is public (MIT).

## [2.5.0] — 2026-10-31
<!-- audience: internal -->

Every release now publishes machine-readable release notes, generated from this changelog so they cannot drift.

### Added
- **release.json** at the repo root: version, date, summary, highlights, tag and compare URLs,
  install and update commands, minimum requirements, and every version with its notes in Markdown.
  Format: `schemas/release-v1.schema.json` (schema version 1; additive changes only).
- **RELEASE.md**: the latest release notes for people.
- **`scripts/release.mjs`** regenerates both from CHANGELOG.md; `--check` fails if either is stale or
  any of the six version stamps differs from the changelog; `--self-test` covers the parser, URLs and drift.
- **Release workflow** (`.github/workflows/release.yml`): runs the self-test and the check on every
  push, pull request and `keel--v*` tag, and checks the tag matches the version. A
  repository_dispatch to the TLA-owned site is written but commented out until the founder enables it.
- **Release convention** in CLAUDE.md: bump, changelog, regenerate, check, merge, tag, push.

## [2.4.3] — 2026-10-31

Closes the remaining items of the cortextOS 2.4.1 upgrade report (12 issues; 1–4 were fixed in 2.4.2).

### Fixed
- **Redirect stubs and the ADR directory are never split parents** (`# ADR.md → moved`, even with a
  `## Parts` heading), on top of 2.4.2's `## Parts` rule. (issue 1)
- **Nested split docs are checked**: any `docs/**.md` with a `## Parts` heading and a sibling folder
  (`docs/adr/README.md` → `docs/adr/readme/`); nested docs are measured, each file once. (2, 9)
- **`--split` recurses in one run** — cutting at `##` down to `######` — until every new part and
  the cut part's remainder fit. (6)
- **Section order kept**: a cut part's pieces become sub-parts named after it (`02` → `02a`, `02b`),
  listed right after it in the Parts table. (6)
- **A single table over budget splits by rows** (header repeated, new rows go to the last part). (5)
- **ADR files are never rewritten**: link repointing skips them; the index lists moved anchors under
  "Moved sections". The rule is stated in conventions, doc-sync and every mode. (7)
- **Backticked `` `docs/NAME.md#anchor` `` pointers are repointed** like markdown links. (8)
- **Writers are split-aware**: `--where <doc> "<section>"` prints the file holding a section;
  change-template, phase-template, doc-sync and the phase / change / closeout / archive / upgrade
  modes write there, never into an index. (10)
- **Keystone headroom**: `--move-out AGENTS.md "<section>"` moves a whole section to
  `docs/agents/NN-<slug>.md` (linked both ways). Upgrade checks headroom before adding keystone
  text and proposes a move-out, never compression. (11)
- **`/keel upgrade` installs `.keel/doc-size.mjs` first, from any version.** (12)

### Tested
- Self-test fixtures for each issue. On a scratch clone of cortextOS `2c5e5a8`: exit 0, 27 files
  each measured once, 0 link errors. Four docs split in one pass each with nothing left over budget
  and `docs/adr/` untouched. With the plan's waiver removed, the plan splits too: the 71 KB deferred
  table is cut by rows, and `--where` finds the right part.

## [2.4.2] — 2026-10-31

Fixes the conflicts a real `/keel upgrade` to 2.4.1 hit on a large project (cortextOS), generically.

### Changed
- **`doc-size.mjs` gives one verdict per doc** — `ok` / `waived` / `archive` / `split` / `manual`,
  each with its reason. doc-sync acts on `archive` and `split` only; `manual` is reported.
- **Archives are never budgeted or split** (`*ARCHIVE*`, `LEGACY_*`, `archive/`, meta `"archives"`);
  `--split` refuses them.
- **A folder beside a doc is a split only if the doc has a `## Parts` heading** — `docs/ADR.md`
  next to `docs/adr/` no longer produced 260 false link errors or measured ADR files as parts.
- **ADR index budget scales with the ADR count** (320 B per `ADR-*.md`); over that → `manual`.
- **Keystone over budget**: archive, then move whole sections out to `docs/agents/NN-<slug>.md`
  behind a `## Parts` table (checked both ways) — never compress wording. "tight" note under 2% headroom.
- **Archive-then-split** is now two verdicts: `archive`, then `split` only on the re-check after
  archiving (`--after-archive`).
- **Generated files and docs without headings** → `manual` instead of a split that fails or is overwritten.
- **Link check** reads reference-style links, angle-bracket links and repo-absolute `/docs/x.md`.
- **`--split` is idempotent**: on an index with nothing new it refuses and changes nothing; new
  sections written into an index move out and append rows to the existing Parts table.

### Added
- **Waivers** in `.keel/meta.json` — `"waivers": {"<doc>": {"reason", "reviewed", "max"?}}`,
  "review due" after `waiverReviewDays` (90). Only the user grants one. Legacy `budgetExceptions`
  are read as unreviewed waivers; `/keel upgrade` moves them after asking.
- Self-test fixtures for every case above (archive, ADR folder + index, legacy and current waivers,
  waiver `max`, generated, no headings, reference/absolute links, tight and over-budget keystone,
  keystone parts, repeat split, new section in an index).

## [2.4.1] — 2026-10-31

### Added
- **`node .keel/doc-size.mjs --split <doc>`** — deterministic split per the 2.4.0 rule: a plain
  doc's `## ` sections move verbatim to `docs/<name>/NN-<slug>.md` (small neighbours merged,
  headings inside code fences ignored) and the parent becomes an index with a Parts table; an
  oversize part keeps its first chunk and moves the rest to new parts added to the index; inbound
  `NAME.md#anchor` links are repointed. Refuses the keystone. The self-test appends to an
  over-limit doc and asserts the split, the links both ways, the repointed link, a second split
  of a grown part, and a clean check afterwards.

### Changed
- **Split-aware doc sync.** `SYNC_RULES` and `.claude/agents/doc-sync.md` now require: write into
  the right part of a split doc, never the index; a part about to breach gets a new part (linked
  both ways) or `--split`; a plain doc an edit would push over budget is split, not piled on. The
  caller's review round checks index-stays-index, links both ways and no breach. The size/link
  check is the last step before the doc-sync commit (no commit with a link error). The Split
  stage runs `--split` first. Security/design subagents follow the same rules if they edit a doc.
- Docs site: split layout covered on Roles, Version (Budgets row), Archive (tool + writing to a
  split doc), "Where things live" and the catalog; badge 2.4.1.

## [2.4.0] — 2026-10-31

### Added
- **Auto-split oversize docs.** A doc over its budget is no longer just reported. Archivable docs
  (IMPLEMENTATION_PLAN, CHANGELOG, RUNBOOK, DEPLOYMENT, ADR index) relocate closed detail first;
  anything still over is split into a sibling folder (`docs/DESIGN.md` → `docs/design/NN-<slug>.md`,
  one part per top-level section, content verbatim, IDs unchanged). The parent becomes a slim index
  whose Parts table links every part; each part links back; inbound anchor links are repointed.
  The keystone (AGENTS.md, CLAUDE.md) is never split — archive only, else `BUDGET_EXCEEDED`.
- **`keel-doc-size.mjs`** (`.keel/doc-size.mjs` in projects): measures every doc once — a split
  doc's index and each part separately against the parent's budget, family total reported, no
  double-counting — names the action per breach, and **fails** (exit 1) when a part is not linked
  from its parent or has no link back. `--self-test` included.
- `defaultBudget` (32 KB) in `.keel/meta.json` for every doc not listed in `budgets`.

### Changed
- `doc-sync.js`: Budget stage runs the script; Archive only for archivable docs; new **Split**
  stage for whatever is still over; a split-link error throws, so the merge after doc-sync stops.
- Generation (Phase 5) splits any doc generated over budget; `/keel version` reports families and
  link errors; `/keel upgrade` proposes the split (parts table) as `BUDGET_EXCEEDED` and applies it
  in U4 only on approval; `/keel archive` offers the split when archiving cannot get a doc under.
- Split mechanics: `keel-archive-guide.md` "Splitting an oversize doc"; conventions "Byte budgets,
  auto-archive & auto-split". Docs site Archive and Upgrade pages updated.

## [2.3.0] — 2026-10-31

### Added
- **Doc-sync role and loop.** Every project gets a `doc-sync` owner: the full-time doc/architect
  agent if one exists (no subagent written), else the repo-local subagent
  `.claude/agents/doc-sync.md`. After each piece of work and before its commit, the caller
  delegates doc sync, reviews the returned Report against `git log` / `git diff main` / the evidence
  record, and sends specific gaps back. **Hard cap: 3 rounds**; remaining gaps become Deferred items
  rows (`Doc sync incomplete: …`) and the caller proceeds and commits. AGENTS.md workflow step 5 and
  a Pre-PR line carry the rule.
- **Report-back delegation model.** AGENTS.md "Delegation": the agent doing the work is the caller
  and supervises its role subagents. The doc-sync, security and design templates end with a fixed
  `## Report` block (role · caller · scope · status · changed · checked · findings · evidence · not
  verified · needs from caller). Subagents never commit, push or message anyone but their caller;
  a caller with its own supervisor keeps reporting upward as before.

### Changed
- `doc-sync.js` holds the doc rules once (`SYNC_RULES`); its Sync stage is the delegate → review →
  feedback loop, then one commit. The phase template's Doc Sync stage now calls `doc-sync.js`
  instead of carrying a second copy of the rules (so phase close-out also gets budget, archive and
  prune). Merge checks accept archive/prune commits after the `docs: sync` commit.
- `/keel upgrade`: "Migrating to keel 2.3" sets up the doc-sync role, replaces `doc-sync.js` and
  non-✅ phase Doc Sync stages, adds the Report block to existing subagents, AGENTS.md step 5 +
  Delegation + Pre-PR line, and the CLAUDE.md row.
- Docs site fully updated for 2.1–2.3.

## [2.2.0] — 2026-10-31

### Changed
- **Review roles are repo-local subagents, not hired agents.** Keel no longer asks an orchestrator
  to create an agent (an orchestrator cannot create lasting agents; one-shot temps are never
  auto-invoked). If the project already has a full-time agent for the role (security/QA, design),
  that agent is handed the skill and recorded in `.keel/meta.json` `agents` as `type: "full-time"`;
  no subagent is written. Otherwise keel writes `.claude/agents/security.md` / `design.md` and
  records `type: "subagent"`.
- Subagent descriptions now say *MUST BE USED PROACTIVELY* after any task that changed code.
- CLAUDE.md template: "Permanent agents" table → "Review subagents" (role · owner · skill · when).

### Added
- **AGENTS.md workflow step 9 "Review before done"** + Pre-PR line: after any feature, refactor,
  bug fix or dependency bump, run the security reviewer on the branch diff before reporting done;
  UI work also runs the design reviewer. Verify stages still call both.
- **Evidence retention** (conventions "Evidence retention"): review runs live in
  `.keel/evidence/<role>/<branch>/<run>/`; keep the newest 3 per branch, prune a merged/deleted
  branch's runs after 30 days (`evidenceRetention` in meta.json); never delete gate records,
  `phase-N/`/`chg-xxx/` artefacts or the security `ledger/`. Script
  `templates/keel-evidence-prune.mjs` (dry run by default, `--self-test`). Owner: the doc/architect
  agent at phase close-out (phase Doc Sync step 10), else whoever runs doc-sync on merge (new
  `Prune` stage).
- **`/keel upgrade` migrates 2.1 agent requests**: an `agents` entry recorded as an orchestrator
  request becomes the full-time agent (if one really exists) or the repo-local subagent, plus step 9,
  the Pre-PR line and the prune script.

Unchanged from 2.1.0: ask-first security-skill install with source + sha shown (Yes / Not now /
Never), update check.

## [2.1.0] — 2026-10-31

### Added
- **Security skill offer.** New projects (Security round) and `/keel upgrade` (U3) offer Cloudflare's
  `security-audit` skill: `npx skills add https://github.com/cloudflare/security-audit-skill --skill
  security-audit --global`. Always asked first, with the source repo and commit sha shown and the
  global, third-party scope stated; "Not now" is re-asked on the next upgrade, "Never" is recorded
  (`securitySkill` in `.keel/meta.json`). Recorded in `skills-lock.json` with its ref.
- **Permanent agents.** Each installed skill gets one owner: a `security` agent (audits each
  branch's diff after dev work; a confirmed high/critical finding is an unmet gate) and a `design`
  agent (impeccable + modern-web-guidance). An existing agent for the role is handed the skill;
  otherwise keel asks the agent orchestrator to create one, or writes `.claude/agents/<role>.md`
  from `templates/agents/`. The phase and change Verify stages call them when `.keel/meta.json`
  `agents` lists them; evidence records gain a `security` block.
- **Update check.** Every invocation compares `.keel/meta.json` `keelVersion` with the installed
  skill (offline) and, best-effort once per session, with the published `plugin.json`; prints at
  most one line. Read-only, no telemetry beyond that one GET. Skip with `KEEL_NO_UPDATE_CHECK=1`
  or `"updateCheck": false`. Opt-in SessionStart hook `templates/keel-update-check.mjs` does the
  same at session start (`--self-test` checks its version compare).

## [2.0.0] — 2026-09-20

Shaped by a retrospective across four keel-documented production projects (mysha, interview-strategist,
ospraye, cortextOS — ~1,800 commits, ~600 doc-touching). The pattern in every one: docs stayed
trustworthy only when every claim carried evidence, and stayed readable only when the journal lived
somewhere other than the keystone. **Breaking:** doc format 2 — existing projects migrate via
`/keel upgrade` (FORMAT_MIGRATION).

### Added
- **Evidence ladder** (`code-read < unit < integration < local-browser < staging < prod-live`). Every
  ✅ carries a level + artefact. Exit gates are tables (`Gate · Evidence level · Artefact · Verified
  by · Status`); a gate whose evidence falls short of its wording is `partial` and the phase stays
  open. Standing rule 7: *claims carry evidence*.
- **Deploy-state ladder** (`on-branch → merged → deployed vNN → live-verified`) with one home:
  `CHANGELOG.md` + `DEPLOYMENT.md` deploy log. Flipped by the Merge step and the deploy procedure,
  never by prose — kills the "flip pre-merge language" commits.
- **Verify stage** in `phase-template.js` between Integrate and Doc Sync: runs every suite once,
  records skipped tests by name, and writes `.keel/evidence/phase-N.json`; doc-sync cites it and
  never re-runs. `prod-live` cannot be written by scripts, only by a deploy.
- **ADR reservation at scope**: the phase script's Setup reserves `ADR-NNN` stubs so parallel
  worktrees never collide on numbers; migrations are timestamp-named.
- **Two work units**: `/keel phase new <slug> [--after N | --split N]` (gated milestone, fractional
  numbering rules) and `/keel change <slug>` (hotfix-weight: `chg/` branch, `CHG-xxx` row,
  CHANGELOG line, `change-template.js`, no phase block). `/keel closeout` generates a deferred-items
  sweep phase past a threshold.
- **Byte budgets + auto-archive**: `.keel/meta.json` `budgets` (keystone 12 KB default); doc-sync's
  deterministic Budget step measures every living doc and runs the archive per breached file, one
  commit each; reports `BUDGET_EXCEEDED` and stops rather than loop.
- **New templates**: `DEPLOYMENT.md` (env matrix, promotion path, build-time vs runtime config,
  pre/post-deploy checklists, rollback, deploy log, gotchas — one doc for all environments),
  `CHANGELOG.md`, `SPIKE.md`, `COST_ANALYSIS.md`, `AUDIT.md`, `FEEDBACK_ROUNDS.md`,
  `keel-meta.json`; `docs/keel-transcript.md` is now a standard output.
- **Decider tags** (`founder` / `engineering` / `legal`) on ADRs and open decisions; open decisions
  are one row per *question* with a Locations column.
- `/keel version` reports doc format and per-file size vs budget.

### Changed
- **ADRs are per-file and table-based** (`docs/adr/ADR-NNN-slug.md`, index + open decisions in
  `docs/adr/README.md`): header table, ≤2-sentence context, Y-statement decision, options with ✓/✗,
  consequences incl. a single `Build deviation` row. Lifecycle `Proposed → Accepted → Built →
  Superseded`. **Addenda abolished** — incidents go to RUNBOOK postmortems, deploy status to the
  deploy log.
- **AGENTS.md is the canonical keystone**; `CLAUDE.md` is `@AGENTS.md` + Claude-only sections.
  Status is a two-row table; hard invariants are `Rule · Enforced by · Gap · Source`; a pre-PR
  checklist is derived from them.
- `RUNBOOK.md`: environments/deploy/rollback moved to DEPLOYMENT; playbooks are `Symptom · Check ·
  Fix · Escalate` tables; new Postmortems register (`PM-xxx`).
- `COMMANDS.md`: deployment section is commands-only; new seed/test-data and local↔remote data
  reconciliation sections; env-var table gains a build-time/runtime `Kind` column.
- `ENGINEERING_DESIGN.md` non-negotiables gain `Enforced by · Exception path · Gap` columns.
- Deferred items gain `Owner · Revisit trigger`; phase-status table gains `Deploy state`.
- `/keel upgrade`: format-1 detection, `FORMAT_MIGRATION` + `BUDGET_EXCEEDED` gap classes, and the
  U0–U7 migration sequence (archive first; classify addenda/status prose with verbatim relocation;
  parallel ADR reformat; evidence levels set to what the prose actually claimed; DEPLOYMENT seeded
  from disk, CHANGELOG from git log; `UPGRADE_REPORT.md` lists every relocation).
- `/keel archive`: categories renamed/added — `KEYSTONE_DRIFT`, `CHANGE_MERGED`,
  `CHANGELOG_OVERFLOW`, `POSTMORTEM_CLOSED`; DEPLOYMENT env matrix and evidence files are never
  archived.
- Delivery/Ops interview round asks about environments, promotion path, build-vs-runtime config,
  deploy authority, and live-verification checks.

### Fixed
- Docs site: `#version` and `#archive` sidebar links were not registered in the section router and
  fell through to the default section.

### Removed
- `references/templates/ADR.md` (single-file ADR template) — replaced by `templates/adr/`.

## [1.3.0] — 2026-08-12

### Added
- `/keel version`: a read-only mode that reports the installed keel skill version (read from
  `SKILL.md`'s own frontmatter — always accurate, no I/O), the version that last touched the
  current project's docs (`.keel/meta.json`), and flags when the project is behind the installed
  skill. Best-effort checks the latest published version on GitHub when a fetch tool is available
  and surfaces the exact update path if newer; degrades silently (never blocks) when it can't.
- `.keel/meta.json` is now written at initial generation (Phase 5), not only on first
  `/keel upgrade` or `/keel archive` — every new keel project has version tracking from day one.

### Fixed
- `.keel/meta.json`'s `keelVersion` field was being written as the literal string `"current"`
  instead of the actual installed version — meaningless for any version comparison, including the
  one `/keel version` now depends on. Now sourced from `SKILL.md`'s `metadata.version`.

## [1.2.0] — 2026-08-12

### Added
- `/keel archive`: a new on-demand mode that trims `CLAUDE.md`, `IMPLEMENTATION_PLAN.md`, and
  `ADR.md` for long-running projects by relocating finished or superseded detail — completed phase
  write-ups, resolved deferred items, superseded ADR bodies — into a new `PHASE_ARCHIVE.md`.
  Nothing is deleted: every archived block keeps its full original content plus a link back from a
  one-line summary left in place, since archived work has a real chance of being revisited. Scoped
  to the `CLAUDE.md` keystone-index target (~70–120 lines) and the living-doc conventions already
  in place; IDs (`Phase N`, `ADR-xxx`) never move. Gated behind a report + `AskUserQuestion`
  permission step, same as `/keel upgrade`. New references: `keel-archive-guide.md` (candidate
  categories, the never-archive list, per-category before/after mechanics),
  `templates/PHASE_ARCHIVE.md`, `templates/ARCHIVE_REPORT.md`.

## [1.1.0] — 2026-07-09

Existing projects pick these up via `/keel upgrade` — Phase U2's audit detects each gap below
(missing `/goal`, pre-phase-branch scripts, uninstalled skill files) and Phase U3 asks permission
before applying.

### Added
- Goal-directed task execution: every worktree agent in a generated `phase-N-<slug>.js` script now
  opens its task with `/goal`, a completion condition (implementation, tests, lint, `verify`
  end-to-end check, and a manual `claude-in-chrome` pass for UI work) that blocks it from ending
  its turn early. The Delivery/Ops interview round now asks how to handle a goal that isn't being
  met — bounded retries then escalate (default), persistent until met, or escalate on first
  failure — and bakes the choice into IMPLEMENTATION_PLAN's Standing rules and every phase script.
- Phase workflow scripts now branch per phase, not per task: a `Setup` step creates/checks out a
  `phase-N-<slug>` integration branch off `main`, task worktrees branch off that (not `main`), an
  `Integrate` step merges each task branch back into it, doc-sync commits land on it, and only
  then does the final `Merge` step put the phase branch — code plus doc-sync, as one unit — into
  `main`. Previously task branches merged straight to `main`, which is what IMPLEMENTATION_PLAN's
  Standing rules already described but the generated script never actually did.

### Fixed
- FE skill integration (Phase 3 / Upgrade U4) previously wrote impeccable and modern-web-guidance
  hook/lockfile config without ever installing the underlying skill files, leaving hooks wired to
  scripts that didn't exist. Now runs the real installers (`npx impeccable skills install`, `npx
  skills add GoogleChrome/modern-web-guidance`) and verifies the files landed before writing any
  downstream config.
- impeccable's hook is no longer hand-written into the shared `.claude/settings.json`; it's
  activated via `/impeccable hooks on`, which owns the gitignored `.claude/settings.local.json`
  per impeccable's own convention. Keel's `settings.json` template now carries only the
  modern-web-guidance hook.
- `skills-lock.json` records the actually-installed version instead of a hardcoded `"latest"`.
- keel-upgrade-guide.md's MISSING_SKILL checks now look for `scripts/hook.mjs` (not just a stub
  `SKILL.md`) and no longer flag impeccable's absence from `settings.json` as a gap.

## [1.0.0] — 2026-06-26

First stable release. Docs site accessibility and quality audit pass.

### Fixed
- Contrast failures: nav-group-label (#475569 → #7a8fa3, 2.45:1 → 5.23:1) and dir-tree code comments (#64748b → #94a3b8, 2.70:1 → 6.7:1 on dark bg)
- Hamburger `aria-expanded` now toggled on the controlling button, not the sidebar nav element
- All 13 content sections get `aria-labelledby` + matching h1 `id` attributes
- Nav group labels get `role="heading" aria-level="2"` for screen reader structure
- First section has `active` class in HTML — content no longer blank without JavaScript
- Callout side-stripe (`border-left: 3px`) replaced with full `border: 1px solid` (absolute ban)
- Removed duplicate Google Fonts `@import` (font already loaded via `<link>` in HTML)
- Active nav border-left reduced from 2px to 1px; font-weight bumped to 600

### Added
- `prefers-color-scheme: dark` support for the content area
- Design tokens: `--sidebar-label`, `--code-comment`, `--surface-light`, `--ink-bright`, `--success`
- Remaining hard-coded hex values (#f8fafc, #f1f5f9, #4ade80) replaced with tokens

## [0.2.0] — 2026-06-15

Improvements distilled from the first real Keel run (the Ospraye interview). Each change addresses
a specific observation from that session.

### Changed
- **Load references, don't work from memory.** SKILL.md now instructs reading the `references/`
  files (persona banks, catalog, conventions) with the Read tool at each phase, with a fallback to
  locate the skill directory by filename if a relative path doesn't resolve.
- **Confirm the ambition tier** with `AskUserQuestion` instead of asserting it (it scopes the suite).
- **Named rounds, not inferred.** Designer and Delivery/Ops must each run as their own announced
  round; the Designer brand/experience question moves to the *front* of that round.
- **Deeper Security/Compliance:** added data-residency / cross-border-transfer probing, recordings
  & biometrics, and the specific-regime prompt (GDPR / UK-GDPR / UAE-KSA PDPL / CCPA / HIPAA …).
- **Product Manager opens with "where does the data/supply come from on day 1?"** plus an explicit
  adoption-friction question (the MVP-fails-on-human-laziness check).
- **Riskiest-assumption question reframed** to offer 2–3 candidate assumptions via `AskUserQuestion`
  rather than asking cold (which yields "not sure").
- New interview rules: **recommend inline** rather than punting, and **stress-test against real-world
  constraints** (platform ToS/API limits, adoption friction, data-flow feasibility) early.
- COMPLIANCE template gains a **Data residency & cross-border transfer** section.

## [0.1.0] — 2026-06-14

Initial release.

### Added
- `keel` skill: a multi-persona interview → adaptive documentation generator for greenfield
  software projects.
- Orchestrator (`SKILL.md`) defining the four-phase workflow: intake → multi-persona interview →
  adaptive doc-set proposal → generation & handoff.
- Reference library: `interview-personas.md` (six-persona panel + question banks),
  `document-catalog.md` (adaptive selection + dependency order), `conventions.md` (house style, ID
  schemes, cross-reference syntax, immutability rules), `almanac-guide.md`.
- 18 reusable document templates (BRD, PRD, ENGINEERING_DESIGN, ARCHITECTURE, HLD, LLD, ADR, NFR,
  DESIGN, COMPLIANCE, THREAT_MODEL, CONNECTOR_SPEC, IMPLEMENTATION_PLAN, COMMANDS, RUNBOOK,
  CLAUDE.md, docs/README, almanac/README).
- **Ways-of-working interview + generation:** the Delivery/Ops round always covers git-from-commit-
  one, branch-per-feature, parallel agents in isolated `git worktree`s, and per-chunk/phase doc
  sync; these answers populate the git/working-workflow in the generated `CLAUDE.md` and the
  `IMPLEMENTATION_PLAN` standing rules.
- **Threat-model & harden pass (Phase 4, opt-in):** adversarially threat-models the generated docs
  and fixes weaknesses *directly in the spec* (controls, `NFR-SEC`, ADRs, exit gates), recording
  threats in `THREAT_MODEL.md`/risk register only for traceability — never as a substitute for the
  fix.
- Claude Code plugin packaging (`plugin.json`) and marketplace manifest (`marketplace.json`) for
  first-class `/plugin install`.
