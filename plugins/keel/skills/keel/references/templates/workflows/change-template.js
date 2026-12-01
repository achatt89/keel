// Keel change workflow template (doc format 2) — the lightweight unit of work.
// Copy to .claude/workflows/chg-<slug>.js (or let `/keel change <slug>` generate it).
// Run: claude --workflow .claude/workflows/chg-<slug>.js   (or via the Workflow tool)
//
// A Change is hotfix-weight: one branch, one agent, one evidence record, one doc-sync, one
// merge. No phase block in IMPLEMENTATION_PLAN, no worktree fan-out. Use it for anything that
// is not a gated milestone — bug fixes, copy changes, config tweaks, a single small feature.
// If the work needs parallel tasks or has exit gates of its own, it is a Phase: use
// phase-template.js via `/keel phase new`.

export const meta = {
  name: 'chg-{{SLUG}}',
  description: "Change: {{CHANGE_ONE_SENTENCE}}",
  phases: [
    { title: 'Setup', detail: 'Branch chg/{{SLUG}} off main; allocate CHG-NNN row' },
    { title: 'Build', detail: 'Single agent, /goal, tests with the code' },
    { title: 'Verify', detail: 'Evidence record .keel/evidence/chg-NNN.json' },
    { title: 'Doc Sync', detail: 'doc-sync.js rules: Changes row, status table, ADR if any, CHANGELOG' },
    { title: 'Merge', detail: 'Merge chg/{{SLUG}} into main; flip deploy state to [merged]' },
  ],
}

phase('Setup')

const setup = await agent(`
  Working directory: <project root>

  Create or resume the change branch and allocate its ID.

  1. git fetch origin main --quiet 2>/dev/null || true
  2. If chg/{{SLUG}} exists: git checkout chg/{{SLUG}}   else: git checkout -b chg/{{SLUG}} main
  3. Allocate CHG-NNN: in docs/IMPLEMENTATION_PLAN.md "## Changes" table (split docs: write to the file \`node .keel/doc-size.mjs --where docs/IMPLEMENTATION_PLAN.md "<section>"\` prints — never the index), highest existing
     CHG number + 1 (zero-padded, 3 digits; CHG-001 if the table is empty or missing — create the
     table if missing, with the columns of the row below). If a row for
     chg/{{SLUG}} already exists (resuming), reuse its number.
     Add the row now so parallel changes cannot take the same number:
       | CHG-NNN | <date +%F> | chg/{{SLUG}} | {{CHANGE_ONE_SENTENCE}} | — | — | on \`chg/{{SLUG}}\` |
     git add -A docs/IMPLEMENTATION_PLAN.md docs/implementation-plan 2>/dev/null; git commit -m "docs: open CHG-NNN — {{SLUG}}"
  4. Report the allocated id.
`, {
  label: 'change-setup',
  effort: 'low',
  schema: {
    type: 'object',
    properties: { id: { type: 'string' }, branch: { type: 'string' } },
    required: ['id', 'branch'],
  },
})

const CHG = (setup && setup.id) || 'CHG-???'
log(`${CHG} on chg/{{SLUG}}`)

phase('Build')

await agent(`
  Working directory: <project root> — on chg/{{SLUG}} (confirm: git branch --show-current).
  Reference the docs the change touches (ARCHITECTURE.md, LLD.md, DESIGN.md as relevant).
  Non-negotiables (ENGINEERING_DESIGN.md) apply unconditionally.

  Your change (${CHG}): {{CHANGE_DESCRIPTION — what, where, the observable result}}

  FIRST — set your exit condition:
    /goal "${CHG} is implemented, its tests pass, lint is clean, and the verify skill confirms
    the behavior end-to-end (plus a manual claude-in-chrome pass if this touches UI)"

  ID rules: migrations are TIMESTAMP-prefixed (YYYYMMDDHHmmss_<slug>), never sequential. If this
  change involves a real decision ("we chose X over Y because Z"), create the ADR now at the next
  free number (1 + the highest ADR number in docs/adr/ file names, docs/ADR.md headings and every docs/adr/README.md row (Reserved rows included, so a number reserved for a later phase is never taken)) in the table form of the oldest docs/adr/ADR-*.md; a change on main has no reservation step, so allocate at creation
  and say so in your report. If the decision is not yours to make (founder / legal), add an Open
  decisions row with a Decider tag instead — never invent one.

  README or usage doc edits: docs under test (conventions "Docs under test"). Examples live in
  examples/ and run in examples.test.*; an error table has a keel:asserts test. Change the
  example or test first, run it, then copy it into the README.

  ── If this touches UI ─────────────────────────────────────────────────────
  - modern-web-guidance search before any new pattern; /impeccable audit <target> after
    (zero P0/P1); manual claude-in-chrome pass on the real path.
  ── End UI ─────────────────────────────────────────────────────────────────

  Steps:
  1. Implement. 2. Tests with the code. 3. npm test && npm run lint (project equivalents).
  4. verify skill end-to-end. 5. Failure → fix, repeat from 3.

  {{GOAL_EXIT_STRATEGY_BLOCK — same policy as IMPLEMENTATION_PLAN Standing rules. Default:
    up to 3 fix-and-retest cycles, then /goal clear, commit what works, and add a deferred-items
    row (Owner · Revisit trigger) stating exactly what is blocking.}}

  6. git add -A && git commit -m "fix|feat(<scope>): <summary> (${CHG})"
  7. Report: 2–3 lines, and honestly the evidence LEVEL reached (code-read | unit | integration |
     local-browser). Verify reproduces; you are not the last word on "done".
  Do NOT merge from here.
`, { label: 'build' })

phase('Verify')

await agent(`
  Working directory: <project root> — on chg/{{SLUG}}.

  Produce the evidence record for ${CHG}. Run the checks yourself, once; do not trust the Build
  report. Same shape as a phase record, with the change's own acceptance as its gates.
  Run a real check before calling anything done: execute it and read its output. A syntax-only
  check, a check that failed to start, or a skipped test is not a check.

  1. Gates = the observable results named in the change description (each one a gate), plus the
     standing gates: lint clean · typecheck clean · unit+integration green · audit clean.
  2. Run the suites once; save raw reports under .keel/evidence/${CHG.toLowerCase()}/ ; record
     skipped tests BY NAME. UI change → claude-in-chrome pass on the local stack, transcript saved
     as an artefact; /impeccable audit output saved (by the "design" owner in .keel/meta.json
     "agents" if set). A "security" owner there audits git diff main...HEAD; a confirmed
     high/critical finding is an unmet gate.
  3. Levels: code-read | unit | integration | local-browser | staging; not "prod-live" (only a
     deploy writes it; step 4b rejects it). A gate whose wording demands a level you did not reach
     is "partial". A check proves a gate only once it has been seen to fail on broken code (failed
     before the fix, or red when the fix is reverted); record how in "failSeen" ("standing tool"
     for lint, typecheck, audit, build). A met gate above code-read with no failSeen is "partial".
  4. Write .keel/evidence/${CHG.toLowerCase()}.json:
     {
       "change": "${CHG}", "branch": "chg/{{SLUG}}", "commit": "<short sha>", "date": "<YYYY-MM-DD>",
       "gates": [ { "gate": "...", "level": "...", "artefact": "...", "verifiedBy": "verify-agent",
                    "status": "met | partial | unmet", "failSeen": "...", "notes": "..." } ],
       "suites": { "<name>": { "files": 0, "passed": 0, "failed": 0, "skipped": [], "report": "<path>" } },
       "impeccable": { "target": null, "p0": 0, "p1": 0, "report": null },
       "security": { "confirmedHighOrCritical": 0, "needsValidation": 0, "report": null }
     }
  4b. node .keel/doc-size.mjs --evidence .keel/evidence/${CHG.toLowerCase()}.json must print
     "evidence ok"; fix the record (never the checker) until it does.
  5. git add .keel/evidence && git commit -m "test(${CHG.toLowerCase()}): verify — <met>/<total> gates met"
  Report the gates table. Do not fix code here; unmet is the finding.
`, { label: 'verify' })

phase('Doc Sync')

// Same rules as doc-sync.js (kept in one place there); this step points at them so the two
// never drift. Budget check + auto-archive run in doc-sync.js's own stages.
await workflow({ scriptPath: '.claude/workflows/doc-sync.js' })

phase('Merge')

await agent(`
  Working directory: <project root>

  Merge chg/{{SLUG}} (${CHG}) into main and flip deploy state to [merged].

  1. git checkout main
  2. git log --oneline main..chg/{{SLUG}} — a "docs: sync" commit must follow the last code
     commit (only auto-archive / prune commits may come after it), and
     .keel/evidence/${CHG.toLowerCase()}.json must exist on the branch. Missing → STOP.
  3. git merge --no-ff chg/{{SLUG}} -m "merge(${CHG.toLowerCase()}): {{CHANGE_ONE_SENTENCE}}"
  4. Flip state — mechanical substitutions only:
     - CHANGELOG.md [Unreleased] lines referencing ${CHG}: [on-branch] → [merged <merge sha>]
     - IMPLEMENTATION_PLAN.md Changes table (split docs: write to the file \`node .keel/doc-size.mjs --where docs/IMPLEMENTATION_PLAN.md "<section>"\` prints — never the index), ${CHG} row, deploy state: "on \`chg/{{SLUG}}\`" → "merged <sha>"
     - AGENTS.md / CLAUDE.md status table Last completed cell: same substitution.
     All these edits go in this ONE commit:
     git add -u && git commit -m "docs: ${CHG.toLowerCase()} merged"
     Then, if .keel/check.mjs exists, run it; fix any status-lag finding (a cell still
     "on \`chg/{{SLUG}}\`"), git commit --amend --no-edit, re-run.
  5. git branch -d chg/{{SLUG}} ; git log --oneline -6
  6. Report. "deployed vNN" / "live-verified" are recorded by DEPLOYMENT.md's deploy procedure,
     not here. DO NOT push unless explicitly instructed.
`, { label: 'merge-to-main' })
