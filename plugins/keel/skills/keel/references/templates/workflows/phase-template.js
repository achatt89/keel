// Keel phase workflow template (doc format 2)
// Copy this file to .claude/workflows/phase-N-<slug>.js and fill in the {{PLACEHOLDERS}}.
// Fill-in rules: every {{…}} is filled at generation and none may remain; every <…> is filled by
// the agent at run time and stays as written. Strings are double-quoted: escape " and \ inside
// them (an apostrophe is safe). Check the result with node --check before committing it.
// Run: claude --workflow .claude/workflows/phase-N-<slug>.js
// Or invoke via the Workflow tool in a Claude Code session.
//
// Stages: Setup → Build → Integrate → Verify → Doc Sync → Merge.
// Verify is the ONLY stage that runs test suites for evidence; Doc Sync cites its output
// (.keel/evidence/phase-N.json) and never re-runs them. Merge flips deploy state to [merged].

export const meta = {
  name: "phase-{{N}}-{{SLUG}}",
  description: "Phase {{N}}: {{PHASE_NAME}}: {{PHASE_GOAL_ONE_SENTENCE}}",
  phases: [
    { title: 'Setup', detail: 'Create/checkout phase-{{N}}-{{SLUG}} off main; reserve ADR IDs' },
    { title: 'Build', detail: "{{TASKS_SUMMARY: the tasks, wave by wave}}" },
    { title: 'Integrate', detail: 'Merge each wave into phase-{{N}}-{{SLUG}} before the next starts; number pending ADRs' },
    { title: 'Verify', detail: 'Run every exit gate once; write .keel/evidence/phase-{{N}}.json' },
    { title: 'Doc Sync', detail: 'doc-sync.js: delegate to doc-sync role, review report (≤3 rounds), commit; budget, archive, prune' },
    { title: 'Merge', detail: 'Merge phase-{{N}}-{{SLUG}} into main; flip deploy state to [merged]' },
  ],
}

// ── PHASE {{N}}: {{PHASE_NAME}} ─────────────────────────────────────────────
//
// Replace each {{TASK_N}} with the actual scope items from IMPLEMENTATION_PLAN Phase {{N}}.
// Each task becomes one worktree agent. Tasks are grouped in WAVES: the tasks of one wave run in
// parallel and must be independent (different files/modules, neither needs the other's code);
// a task that needs another task's output goes in a later wave. Each wave is merged into the
// phase branch before the next wave starts, so later waves build on it. When unsure, give each
// task its own wave (fully sequential): slower, never wrong.
//
// Branch structure: one phase branch (phase-{{N}}-{{SLUG}}) is the integration point for
// every task in this phase. Task worktrees branch off it, merge back into it, and only the
// phase branch — carrying every task's code plus the doc-sync commit — ever merges to main.
// Never merge a task branch directly to main.
//
// Parallel-work ID rules (conventions.md): sequential IDs allocated at build time collide
// across worktrees. So: (1) ADR numbers are RESERVED here in Setup, before any task runs;
// (2) migration files are TIMESTAMP-prefixed (e.g. 20260920143000_add_waitlist.sql), never
// sequential (0013_…); (3) any other sequential registry the project has (seed ids, tags) gets a
// uniqueness test that Integrate runs.

// Decisions this phase's IMPLEMENTATION_PLAN scope block names, with the numbers already reserved
// for them ("ADRs reserved at scope" line and docs/adr/README.md index). One entry per ADR:
// "ADR-NNN <slug>". The number is fixed here at generation; Setup never recomputes it, so an
// unplanned ADR landing earlier can never shift it. Leave empty ([]) if the scope names none.
const RESERVED_ADRS = [
  "{{ADR-NNN slug, e.g. ADR-014 email-provider}}",
  "{{ADR-NNN slug}}",
]

phase('Setup')

await agent(`
  Working directory: <project root>

  Create or resume the Phase {{N}} integration branch, then reserve ADR IDs.

  Branch:
  1. git fetch origin main --quiet 2>/dev/null || true
  2. If phase-{{N}}-{{SLUG}} already exists (resuming a partially-done phase): git checkout phase-{{N}}-{{SLUG}}
     Otherwise: git checkout -b phase-{{N}}-{{SLUG}} main
  3. Confirm: git branch --show-current  (must print phase-{{N}}-{{SLUG}})

  Reserve ADR IDs (skip if ${JSON.stringify(RESERVED_ADRS)} is empty or every stub already exists — resuming):
  4. Each entry is "ADR-NNN <slug>" and its number is FIXED: use it exactly, never compute a new
     one. If docs/adr/ADR-NNN-*.md already exists for a different slug, STOP and report the clash
     (the reservation was broken elsewhere); do not renumber anything.
  5. For each entry whose file does not exist yet, create docs/adr/ADR-NNN-<slug>.md in the shape
     of the oldest docs/adr/ADR-*.md (same header fields, headings and table rows, cells emptied)
     with: title "ADR-NNN — <slug, humanised>", Status row = "Proposed (reserved for Phase {{N}},
     <today>)", every other cell "TBD (filled by the task that decides this)".
     Its docs/adr/README.md index row (Reserved at scope) becomes Status "Proposed"; add the row
     if it is missing.
  6. Commit: git add docs/adr && git commit -m "docs: reserve ADR-<first>..<last> for phase {{N}}"
  7. Report the mapping slug → ADR-NNN (tasks are told this in their prompt via the Build step).

  Do not do any task work here — this step only ensures the integration branch exists, is
  checked out, and the phase's decision slots are numbered before any worktree branches from it.
`, { label: 'phase-branch-setup' })

const WAVES = [
  // Wave 1: tasks nothing else in this phase depends on (often the scaffold).
  ["{{TASK_1, e.g. Scaffold the service per LLD.md §2}}"],
  // Wave 2: tasks that need wave 1 merged, independent of each other.
  [
    "{{TASK_2, e.g. Implement auth module per LLD.md §3.1: login, session, role checks}}",
    "{{TASK_3, e.g. Build the core UI screen per DESIGN.md §6.1: run /impeccable shape first}}",
  ],
  // Add or remove waves and tasks. One task = one worktree. Tasks in one wave never write the same files.
]

const buildTask = (task, label) => agent(`
  You are working in a git worktree of <project root>.
  Reference these docs before starting: IMPLEMENTATION_PLAN.md Phase {{N}}, ARCHITECTURE.md, LLD.md.
  Non-negotiables (ENGINEERING_DESIGN.md) apply unconditionally.

  Your task: ${task}

  0. Confirm this worktree branched from phase-{{N}}-{{SLUG}}, not main — if it didn't, fix it
     before writing any code:
       git merge-base --is-ancestor phase-{{N}}-{{SLUG}} HEAD || git rebase phase-{{N}}-{{SLUG}}

  FIRST — set your exit condition:
    /goal "${task} is implemented, its tests pass, lint is clean, and the verify skill confirms
    the behavior end-to-end (plus a manual claude-in-chrome pass if this touches UI)"
  This is a real Claude Code primitive — it blocks you from ending your turn until the condition
  holds. Treat it as your directive, not a checklist to skim.

  ── ID rules (other worktrees are running in parallel — these prevent collisions) ────
  - Migrations: TIMESTAMP-prefixed file names (YYYYMMDDHHmmss_<slug>.<ext>), never the next
    sequential number. If the project's migration tool insists on sequence numbers, say so in
    your report — Integrate will renumber, but do not pick a number yourself.
  - ADRs: Setup reserved docs/adr/ADR-NNN-<slug>.md stubs for this phase (see its report / git log
    on phase-{{N}}-{{SLUG}}). Write your decision INTO the matching stub (fill every TBD cell,
    flip Status to "Accepted (<today>)"). Do not create a new ADR number. If you must record a
    decision that has no reserved stub, create docs/adr/ADR-{{N}}-pending-<slug>.md (literally the
    word "pending", no number) — Integrate assigns the number.
  - Who accepts (IMPLEMENTATION_PLAN "Who accepts a decision"): a stub whose Deciders are
    engineering only is yours: fill it and flip it to Accepted. A founder or legal stub stays
    "Proposed": build its stated safe default, keep or add its row in docs/adr/README.md's Open
    decisions table with its Decider tag, and stop only at the Human gate that row names.
    Never invent a decision to fill a stub.
  ── End ID rules ───────────────────────────────────────────────────────────

  ── If this task writes or edits a README or usage doc ─────────────────────
  Docs under test (conventions "Docs under test"): each code example is a file in examples/
  with its expected output, copied word for word under <!-- keel:example examples/<file> -->;
  examples.test.* runs them all. An error table carries <!-- keel:asserts <test file> --> above
  its header, and that test triggers every row's code on that row's method. Write the example
  or test first, run it against the code, then copy it into the README.
  ── End docs section ───────────────────────────────────────────────────────

  ── If this task includes UI work ──────────────────────────────────────────
  1. Run /impeccable shape <feature> FIRST — plan the UX/UI before writing code.
  2. Check modern-web-guidance before any new UI pattern:
       npx -y modern-web-guidance@latest search "<what you want to achieve>"
       npx -y modern-web-guidance@latest retrieve "<id>"  (for the full guide)
  3. After the feature is functionally complete:
       /impeccable critique <target>   (UX review)
       /impeccable audit <target>      (technical gate — must pass with zero P0/P1)
  4. Manually verify in-browser with claude-in-chrome — drive the actual golden path and its
     key edge cases; reading the code back is not verification.
  ── End UI section ─────────────────────────────────────────────────────────

  Implementation steps:
  1. Read the relevant spec sections listed above.
  2. Implement the task following the spec.
  3. Write tests alongside the code (unit for logic, integration for cross-module behaviour).
  4. Run tests and lint: npm test && npm run lint  (or project equivalent).
  5. Run the verify skill — exercise the change end-to-end, not just tests/typecheck.
  6. If anything fails: fix it and repeat from step 3. Do not stop on a failure — that's what
     /goal is for.

  {{GOAL_EXIT_STRATEGY_BLOCK — filled from IMPLEMENTATION_PLAN's Standing rules choice. Example
    (bounded-retries-then-escalate, the default): "Retry budget: up to 3 fix-and-retest cycles.
    If the goal still isn't met after 3 attempts, stop — run /goal clear, commit whatever is
    working, and add a row to IMPLEMENTATION_PLAN's deferred-items table (in the part \`node .keel/doc-size.mjs --where docs/IMPLEMENTATION_PLAN.md "Deferred"\` prints if the plan is split) stating exactly what's
    blocking and why, for human review."}}

  7. Stage and commit all changes: git add -A && git commit -m "feat(${task.slice(0,40)}): ..."
  8. Return: your branch name (git branch --show-current), a 2–3 line summary, and — honestly —
     the evidence LEVEL you reached for this task (code-read | unit | integration | local-browser).
     Verify will re-run suites; you are not the last word on "done".

  Do NOT merge or push from here — the Integrate step merges your branch into phase-{{N}}-{{SLUG}}.
`, { isolation: 'worktree', label })

const branchesOf = results => results
  .map(r => !r ? null : typeof r === 'string' ? r.match(/worktree-[a-z0-9-]+/)?.[0] || null : r.branch || null)
  .filter(Boolean)

for (const [w, wave] of WAVES.entries()) {
  phase('Build')
  const results = await parallel(wave.map((task, i) => () => buildTask(task, `wave-${w + 1}-task-${i + 1}`)))
  const branches = branchesOf(results)
  phase('Integrate')
  log(`Integrating wave ${w + 1} into phase-{{N}}-{{SLUG}}: ` + (branches.length ? branches.join(', ') : 'checking git worktree list'))
  await agent(`
  Working directory: <project root>

  Merge wave ${w + 1} of Phase {{N}} (${branches.join(', ') || 'every task worktree branch'}) into the
  phase-{{N}}-{{SLUG}} integration branch, so the next wave branches from code that includes it.
  This is NOT the final merge to main — main is untouched until the Merge step, after doc-sync.

  1. Checkout the integration branch: git checkout phase-{{N}}-{{SLUG}}
  2. List active worktrees: git worktree list
  3. For each task branch (from worktree list, excluding the main checkout):
       git merge --no-ff <branch> -m "merge(phase-{{N}}): <branch-task-description>"
     Resolve conflicts if any arise; re-run the failing task's tests after resolving.
  4. Remove each task worktree: git worktree remove <path> --force
  5. Delete merged task branches: git branch -d <branch>
  6. ID collision sweep (after all merges):
     - Pending ADRs: for each docs/adr/ADR-{{N}}-pending-*.md, assign the next free number, git mv
       it to ADR-NNN-<slug>.md, fix its title and add its index row. Commit "docs: number pending
       ADRs from phase {{N}}". Next free = 1 + the highest ADR number found anywhere, reserved
       rows included, so a reserved number is never taken:
         { ls docs/adr/ 2>/dev/null; grep -ohE 'ADR-[0-9]+' docs/adr/README.md docs/ADR.md docs/IMPLEMENTATION_PLAN.md 2>/dev/null; } \\
           | grep -oE 'ADR-[0-9]+' | sed 's/ADR-//' | sort -n | tail -1
     - Migrations: if two migration files share a sequence prefix (project uses sequential
       numbering despite the rule), renumber the later-merged one and commit
       "fix(phase-{{N}}): renumber migration <old> -> <new> — collision". Say in the report
       that the project should move to timestamp names.
     - Run any registry uniqueness tests the project has (seed ids, capability tags, route names).
  7. Confirm: git log --oneline -8

  Report: branches integrated, worktrees removed, any conflicts and how resolved, any IDs renumbered.
`, { label: `integrate-wave-${w + 1}` })
}

phase('Verify')

// The ONE place suites run for evidence. Output is the machine-citable record Doc Sync fills
// the exit-gate table from. Build agents' own "it passes" claims are inputs, not evidence.
await agent(`
  Working directory: <project root> — must be on phase-{{N}}-{{SLUG}} (confirm: git branch --show-current).

  Produce evidence for every exit gate of IMPLEMENTATION_PLAN.md Phase {{N}} and write it to
  .keel/evidence/phase-{{N}}.json. You run the checks yourself, once. Do not trust the Build
  agents' summaries — reproduce.
  Run a real check before calling anything done: execute it and read its output. A syntax-only
  check, a check that failed to start, or a skipped test is not a check.

  1. Read IMPLEMENTATION_PLAN.md Phase {{N}} — list every exit gate verbatim (the Gate column of
     its exit-gate table, or the bullets if not yet tabular).
  2. Run the full suite set once, capturing counts and every skipped test BY NAME:
       lint · typecheck · unit · integration · isolation/critical suites · e2e/smoke · audit
       (npm audit or equivalent) · build.   Use the project's COMMANDS.md names.
     Save raw reports under .keel/evidence/phase-{{N}}/ (test-report.txt, audit.txt, …).
  3. For each gate, decide the highest evidence LEVEL you actually observed:
       code-read      — you read the code; nothing executed
       unit           — unit tests exercised it
       integration    — cross-module / real DB or service in a test
       local-browser  — a real claude-in-chrome pass on the local stack (save the transcript to
                        .keel/evidence/phase-{{N}}/browser-<gate-slug>.md)
       staging        — observed on a deployed staging env
     Not "prod-live": only a deploy (DEPLOYMENT.md deploy log) writes it; step 5b rejects it.
     A check proves a gate only once it has been seen to fail on broken code: the test failed
     before the fix, or went red when you reverted the fix or broke the assertion. Record how in
     "failSeen" (a standing tool gate such as lint, typecheck, audit or build: "standing tool").
     A met gate above code-read with no failSeen is "partial".
     If a gate's own wording demands a level you did not reach (e.g. it says "in a browser" and
     you only have unit tests), status is "partial", not "met". Say what is missing in notes.
  4. UI phases: run the claude-in-chrome golden path + key edge cases against the local stack,
     and /impeccable audit <target> (zero P0/P1 is a gate). Save transcripts/outputs as artefacts.
     If .keel/meta.json "agents" has a "design" owner (subagent or full-time agent), it runs this audit.
  4b. Security: if .keel/meta.json "agents" has a "security" owner, it audits this branch's diff
     (git diff main...HEAD). A confirmed high/critical finding is an unmet gate. Report path
     goes in "security" below.
  5. Write .keel/evidence/phase-{{N}}.json with EXACTLY this shape:
     {
       "phase": "{{N}}",
       "branch": "phase-{{N}}-{{SLUG}}",
       "commit": "<git rev-parse --short HEAD>",
       "date": "<YYYY-MM-DD>",
       "gates": [
         {
           "gate": "<verbatim gate text>",
           "level": "code-read | unit | integration | local-browser | staging",
           "artefact": "<commit sha | .keel/evidence/phase-{{N}}/<file> | CI run URL | browser transcript path>",
           "verifiedBy": "verify-agent",
           "status": "met | partial | unmet",
           "failSeen": "<how the check was seen to fail on broken code; empty for code-read>",
           "notes": "<what was observed; for partial/unmet, exactly what is missing>"
         }
       ],
       "suites": {
         "<suite name>": { "files": <int>, "passed": <int>, "failed": <int>, "skipped": ["<test name>", "..."] , "report": "<path>" }
       },
       "impeccable": { "target": "<path or null>", "p0": <int>, "p1": <int>, "report": "<path or null>" },
       "security": { "confirmedHighOrCritical": <int>, "needsValidation": <int>, "report": "<path or null>" }
     }
     Every gate in the plan appears exactly once. Unknown = "unmet", never omitted. The
     "Doc-sync commit present" gate is not yours: record it "pending-merge"; the Merge stage
     ticks it once the docs: sync commit exists.
  5b. node .keel/doc-size.mjs --evidence .keel/evidence/phase-{{N}}.json must print "evidence ok";
     fix the record (never the checker) until it does.
  6. Commit: git add .keel/evidence && git commit -m "test(phase-{{N}}): verify — <met>/<total> gates met"

  Report: the gates table (gate · level · status) and any suite failures. Do NOT fix code here —
  if a gate is unmet, the report is the finding; Doc Sync records it as 🔄 with a note.
`, { label: 'verify' })

phase('Doc Sync')

// MANDATORY — do not skip. No merge to main without the doc-sync commit, and it lands on the
// phase branch (not main). doc-sync.js holds the rules once: it delegates to the doc-sync role,
// reviews its report (≤3 feedback rounds, leftovers → deferred items), commits, then runs the
// budget check, auto-archive and evidence retention (this script's caller is the phase close-out
// owner). It cites .keel/evidence/phase-{{N}}.json and re-runs nothing.
await workflow({ scriptPath: '.claude/workflows/doc-sync.js' })

phase('Merge')

await agent(`
  Working directory: <project root>

  Merge the completed phase-{{N}}-{{SLUG}} branch (code + evidence + doc-sync commit) into main,
  then flip deploy state to [merged] — the one and only state edit this step makes.

  1. Checkout main: git checkout main
  2. Confirm phase-{{N}}-{{SLUG}} is fully ready: git log --oneline main..phase-{{N}}-{{SLUG}}
     — a "docs: sync" commit must follow the last code commit (only auto-archive / prune
     commits may come after it), and
     .keel/evidence/phase-{{N}}.json must exist on the branch. If either is missing, STOP.
  2b. Merge review (IMPLEMENTATION_PLAN Standing rules "Merge review"):
     - "founder": STOP here. Report the review packet (git diff --stat main...phase-{{N}}-{{SLUG}},
       .keel/evidence/phase-{{N}}.json, the security and design report paths) and do not merge.
     - "agents" (or no rule): the evidence file's security entry must show 0 confirmed high or
       critical, and for UI 0 P0/P1; if not, STOP. If no security review ran, run the security owner on
       git diff main...phase-{{N}}-{{SLUG}} now and apply the same rule. No security owner (the
       security skill was declined): one subagent reviews that diff against the ENGINEERING_DESIGN
       non-negotiables, the THREAT_MODEL mitigations and the AGENTS.md pre-PR checklist, writes
       .keel/evidence/phase-{{N}}/security-review.md, and the same rule applies to its findings.
  3. Merge: git merge --no-ff phase-{{N}}-{{SLUG}} -m "merge(phase-{{N}}): {{PHASE_NAME}}" \\
       -m "Reviewed-by: security <report path>" [-m "Reviewed-by: design <report path>"]
  4. Flip state — mechanical text edits only, no re-wording:
     - CHANGELOG.md: every [Unreleased] line tagged [on-branch] that references Phase {{N}} →
       [merged <short sha of the merge commit>]
     - IMPLEMENTATION_PLAN.md phase status table (split docs: write to the file \`node .keel/doc-size.mjs --where docs/IMPLEMENTATION_PLAN.md "<section>"\` prints — never the index), Phase {{N}} row, Deploy state column:
       "on \`phase-{{N}}-{{SLUG}}\`" → "merged <sha>"
     - AGENTS.md / CLAUDE.md status table, Last completed cell: same substitution; and any
       docs/README.md or README.md status line for Phase {{N}} ("not built", "no phase built yet", ⬜).
     - Phase {{N}} exit gates: tick "Doc-sync commit present" ✅ (\`code-read\`, the docs: sync sha).
       If every gate is now ✅, set the Phase {{N}} Status to ✅. Otherwise each gate still open
       becomes a Deferred items row (what, why open, when to revisit) and the Status reads
       "✅ merged, N gate(s) deferred (D-xx)". The AGENTS.md "Now" row names the next phase,
       never "close Phase {{N}}": a merged phase is finished; its leftovers are deferred rows.
     - Phase {{N}} deliverables: tick each "- [ ]" whose files exist; one that is not done stays
       unticked with what is missing, and becomes a Deferred items row.
     All these edits go in this ONE commit — none may be left for later:
     git add -u && git commit -m "docs: phase {{N}} merged"
     Then, if .keel/check.mjs exists: node .keel/check.mjs. A status-lag finding means a status
     cell still says "on \`phase-{{N}}-{{SLUG}}\`": fix it, git commit --amend --no-edit, re-run.
     Fix a deliverable-unticked or adr-mention-stale finding the same way.
  5. Delete the phase branch: git branch -d phase-{{N}}-{{SLUG}}
  6. Confirm: git log --oneline -8
  7. Report: what merged, any conflicts and how resolved. Remind: "deployed vNN" and
     "live-verified" are recorded by the deploy procedure in DEPLOYMENT.md (deploy log +
     CHANGELOG stamp), not here.

  DO NOT push to origin unless explicitly instructed.
`, { label: 'merge-to-main' })
