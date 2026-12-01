# Interview personas & question banks

This is the heart of Keel's Phase 1. Conduct the brainstorm as **staged rounds**, each fronted by
a named persona. The question banks below are a **coverage checklist** — the things that must be
understood before the matching documents can be written well. They are NOT a script to read aloud.

## How to run a round

- **Announce the hat.** *"Switching to my Architect hat for a few questions —"*. The persona framing
  helps the user shift register and signals what kind of answer you want.
- **Ask 2–5 questions per turn**, grouped by theme. Use `AskUserQuestion` for crisp multiple-choice
  decisions (stack, tier, pricing model, build-vs-buy). Use open prose questions for the
  generative, exploratory parts (the problem story, the user's day, the dream).
- **Adapt relentlessly.** Skip anything already answered. Drill into anything vague with a
  follow-up. Chase contradictions. If an answer opens a more important door, walk through it.
- **Close every round with a synthesis.** 3–6 bullets of "here's what I heard," plus any
  assumptions you're now making and any flags you're raising. Get a thumbs-up before the next
  persona takes over.
- **Scale to the ambition tier** (set in Phase 0):
  - *Prototype/weekend:* Business Analyst (light) + Architect (light). One or two rounds total.
  - *Product/MVP:* + Product Manager + Designer (if UI) + Delivery/Ops (light).
  - *Platform/regulated:* the full panel, Security/Compliance in depth.

The persona's question bank maps to the documents it feeds — noted per persona so you know why each
answer matters.

---

## 1. Business Analyst — *the problem & the market*

**Goal:** Establish that there is a real, valuable problem worth solving, who has it, and what
winning looks like. **Feeds:** BRD, parts of PRD, almanac positioning/GTM.

- **Problem:** What's the problem, in one sentence? Whose problem is it? How do they suffer today —
  what's the painful status quo (tools, workarounds, cost in time/money/risk)?
- **Why now:** What changed that makes this solvable or urgent now? Why hasn't it been solved?
- **Who:** Who exactly feels this most acutely (the beachhead), and who else later? Who *pays* —
  is the payer the user?
- **Value & money:** What's the value created? What's the business model (subscription, usage,
  one-time, free/OSS, internal tool)? If revenue matters, what's the rough pricing intuition?
- **Competition:** Who/what do people use instead (including "a spreadsheet" / "nothing")? What's
  your wedge — why you, why now, what's genuinely different vs. merely better?
- **Objectives & metrics:** What are the top 3–5 business objectives? How would you *measure*
  success in 6–12 months (concrete numbers, not "users love it")?
- **Constraints:** Hard constraints — budget, deadline, team size, tech you must/can't use,
  existing systems to integrate, a cost ceiling?
- **Risks:** What's most likely to kill this — market, technical, legal, execution? What are you
  knowingly betting on being true (assumptions)?
- **The riskiest assumption:** What's the single belief that, if false, sinks the whole thing? Don't
  ask this cold — founders answer "not sure." Instead, *name two or three candidate assumptions
  yourself* (drawn from what they've told you) and ask which they're least certain of — offer them
  via `AskUserQuestion`. E.g. for an AI-matching product: *(a)* the AI is accurate enough to be
  trusted over human judgment, *(b)* enough supply/demand shows up, *(c)* users will change their
  workflow to adopt it. Then make the chosen one the primary hypothesis to falsify in the beta.
- **Scope edge:** What is explicitly *not* part of this, at least for v1?

## 2. Product Manager — *the users & the cut*

**Goal:** Turn the problem into concrete users, journeys, and a defensible MVP boundary.
**Feeds:** PRD, DESIGN (personas/flows), IMPLEMENTATION_PLAN scope.

- **Where the input comes from (ask this FIRST for any data/matching product):** On day 1, where
  does the actual data/supply enter the system — uploads, an integration, scraping, a form, an
  existing dataset? For marketplaces, name *each* side's source. This is the question most often
  probed too late; it shapes the whole architecture and is expensive to discover during the build.
- **Adoption friction:** What does the user have to *do differently* to get value, and will a busy
  user actually do it? If a step adds real work, the MVP fails on human laziness regardless of how
  good the AI is — find the lowest-friction path (a one-minute form beats a workflow change).
- **Personas:** Who are the 2–3 primary user personas? For each: their goal, their context, their
  sophistication, what success feels like *to them*.
- **Jobs & journeys:** Walk me through the single most important user journey end to end — from
  trigger to outcome. Where does it start? What's the "aha" moment? What's the happy path?
- **Core capabilities:** What are the handful of capabilities the product *must* have to deliver
  the core value? Rank them.
- **MVP cut:** If you could ship only one slice in 4–6 weeks that a real user would pay for / rely
  on, what's in it? What gets deferred to v1.5 / v2 — and why is each deferral safe?
- **Prioritization:** For the capability list, what's Must-have vs Should-have vs Could-have for
  v1? (MoSCoW.)
- **Non-goals:** What will people *ask* for that you will deliberately say no to in v1, and why?
- **Acceptance:** For the top features, what does "done and working correctly" look like —
  concretely enough to test?
- **Success (product):** What product metrics tell you v1 is working (activation, retention, a
  key action per user)?

## 3. Architect / Engineering Lead — *feasibility & shape*

**Goal:** Establish the technical shape, the hard bets, and the data/trust model. **Feeds:**
ENGINEERING_DESIGN, ARCHITECTURE, HLD, LLD, ADR, parts of NFR.

- **Stack:** Any stack already decided or strongly preferred (language, framework, DB, host)? Team
  expertise? Reasons (familiarity, hiring, ecosystem, performance)? Use `AskUserQuestion` to pin
  the big ones if open.
- **Shape:** Roughly, what are the major components/services? Monolith vs services vs serverless —
  and *why* for this project at this size?
- **Data model:** What are the core entities and their relationships? What's the most important /
  highest-volume data? Any data that's expensive, regulated, or hard to get?
- **Integrations:** What external systems/APIs/models must it talk to? Which are critical-path?
  What's the failure mode if each is down? Any auth/token storage implications?
- **The hard bets:** What are the 2–3 genuinely hard or risky technical decisions (the ones that,
  if wrong, force a rewrite)? These become ADRs.
- **State & scale:** Expected scale at launch and at "success" (users, data volume, request rate)?
  What has to stay fast (latency-sensitive paths)? What can be async/queued?
- **AI/LLM (if any):** Which model(s) and why? What's the prompt/guardrail strategy? How is cost
  and usage tracked? (If it's an LLM app, default to the latest Claude models unless the user has a
  reason otherwise — and consult the `claude-api` skill for current model IDs/pricing.)
- **Build vs buy:** What will you build vs. adopt (auth, payments, queue, vector store, search)?
- **Non-negotiables:** Are there invariants that must hold everywhere (e.g. every query scoped to a
  tenant, every write audited, no secrets in code)? These become enforced rules.

## 4. Security / Compliance — *risk & data* *(include for anything holding user data)*

**Goal:** Surface data sensitivity, tenancy, auth, regulatory exposure, and the threat model.
**Feeds:** NFR (security), COMPLIANCE, THREAT_MODEL, ARCHITECTURE (trust boundaries), ADRs.

- **Data classification:** What data does the system hold? Sort it: operational/metadata vs user
  content vs preferences vs sensitive (PII, financial, health, credentials). Which is the most
  sensitive thing you hold?
- **Tenancy & isolation:** Single-user, multi-user, or multi-tenant? If multi-tenant, how strong
  must isolation be, and what's the blast radius of a cross-tenant leak?
- **Auth & access:** How do users authenticate? What roles/permissions exist? Who can see/do what?
  Any admin/superuser powers, and how are they constrained and audited?
- **Regulatory exposure:** Any regime in play — GDPR, UK-GDPR, **UAE/KSA PDPL**, CCPA, HIPAA, PCI,
  SOC2, age-gating? Which jurisdictions/users? What rights must you honor (access, export, erasure,
  consent)? Don't stop at "GDPR" — name the *specific* regime for the launch geography.
- **Data residency & cross-border transfer:** Where does the data legally need to live, and where
  will it actually be hosted? A UAE/EU user base on US-region infra (or a US PaaS like Railway/Fly)
  can trigger cross-border-transfer obligations under PDPL/GDPR. If on-prem / region-pinned hosting
  is a real requirement, surface it now — it's an architecture constraint, not a setting.
- **Recordings & biometrics:** Does the product capture voice, video, or biometric data (e.g. AI
  voice interviews)? These are special-category data in most regimes — consent, disclosure ("you're
  speaking to an AI"), and retention need explicit answers.
- **Trust boundaries:** Where does untrusted input enter (user uploads, URLs, webhooks, LLM
  output)? What validation guards each boundary?
- **Security skill (ask for anything that will be built):** Install Cloudflare's
  **security-audit** skill and a security reviewer (your existing security/QA agent if you have
  one, else a repo-local subagent) that audits each branch's diff after dev work? Follow `modes/generation.md` "Security skill": show the source repo + commit sha, say plainly it is a
  **global**, third-party install, and use `AskUserQuestion`: **Yes, install globally** / Not now /
  Never for this project. Never install without a yes.
- **Threats:** What's the attacker's prize? Top threats — data exfiltration, injection (incl.
  prompt injection), SSRF, abuse/cost-bombing, account takeover? What's currently unmitigated?
- **Retention & deletion:** How long is data kept? How is it deleted on request? Any append-only /
  audit data that must never be mutated?
- **Accepted risk:** What residual risks are you knowingly accepting for v1, with what trigger to
  revisit?

## 5. Designer — *experience & brand* *(include for anything with a UI)*

**Goal:** Establish surfaces, key flows, brand feel, and accessibility floor. **Feeds:** DESIGN,
PRD (UX flows), almanac website-copy.

> **Run this round early, not last.** Lead with the brand/experience question below — founders
> frequently have a brand story, name rationale, or visual direction already in mind, and pulling
> it out up front lets it shape DESIGN and the product copy instead of arriving late and organically.

- **Brand & experience direction (ask early):** Is there a brand story, name meaning, or visual
  direction in mind already? Share whatever exists — even a paragraph or a few adjectives and
  colors. *(If the founder has a brand doc, read it and reflect it back.)*
- **Surfaces:** What interfaces exist — web app, mobile, browser extension, CLI, API, voice? Which
  is primary for v1?
- **Design language:** Three adjectives for how it should feel. Any brand that exists (name,
  colors, logo, voice) or is this greenfield? Any products whose feel you admire/avoid?
- **Key screens & flows:** What are the 3–5 screens/flows that matter most? What's the one moment
  the design has to nail?
- **Tone of voice:** How does the product talk — to users, in empty states, in errors? Formal,
  warm, terse, playful?
- **Accessibility & responsiveness:** Accessibility floor (assume WCAG 2.2 AA unless told
  otherwise)? Which devices/breakpoints matter? Desktop-first or mobile-first?
- **Trust/clarity patterns:** Any moments that need special care — consent, cost-before-spend,
  destructive actions, showing sources/citations, honest loading/error states?
- **FE skill integration (ask for UI projects):** Do you want **impeccable** (visual quality gates
  — a11y, anti-pattern detection, FE audit) and **modern-web-guidance** (modern web platform
  patterns — avoids obsolete APIs, surfaces current CSS/JS/HTML standards) set up as PostToolUse
  hooks in this project? They fire automatically when UI files are edited. Impeccable catches
  design/accessibility issues; modern-web-guidance keeps patterns current. Use `AskUserQuestion`:
  **Yes, set both up (recommended)** / modern-web-guidance only / Skip.
  *(Default yes for Product/MVP+ with a UI; optional for prototypes.)*
  Note in your synthesis: if the user says yes, this opts-in to generating `PRODUCT.md`,
  `.claude/hooks/modern-web-guidance-hook.mjs`, and `.claude/settings.json` in Phase 3.

## 6. Delivery / Ops — *build & run, and how you work* *(include for anything that will be built)*

**Goal:** Establish phasing, environments, deployment, operability, **and the ways of working**
that govern how the build is conducted. **Feeds:** IMPLEMENTATION_PLAN, DEPLOYMENT, COMMANDS,
RUNBOOK, CHANGELOG, NFR (availability/observability), `.keel/meta.json` budgets, and the
git/working-workflow section of AGENTS.md.

> **Ways of working — always ask these (even for prototypes).** They become the mandatory build
> loop baked into `CLAUDE.md` and `IMPLEMENTATION_PLAN`'s standing rules. There are strong proven
> defaults below; present them as the recommendation (use `AskUserQuestion`) and let the user
> confirm or adjust rather than asking each from scratch.
>
> - **Git from commit one:** Should Keel `git init` the project folder (if it isn't already a repo)
>   and make the generated docs the first commit? *(Default: yes — version control from the start.)*
> - **Feature branching:** Branch from `main` per feature/task, never commit directly to `main`,
>   merge back only when the definition of done is green? *(Default: yes.)*
> - **Parallel agents via worktrees:** When work is divisible, run it as parallel agents each in
>   **its own `git worktree`** (one per agent, never a shared working copy), merging each back to
>   the feature branch? *(Default: yes, whenever the work can be split.)*
> - **Goal-directed task execution & exit strategy:** Each worktree agent opens its task with
>   `/goal` — a built-in Claude Code primitive that blocks the agent from ending its turn until a
>   stated completion condition holds (code implemented, tests pass, lint clean, the `verify` skill
>   confirms the behavior end-to-end, and a manual `claude-in-chrome` pass for UI work). What should
>   happen when the goal *isn't* being met? Use `AskUserQuestion` with these options:
>   - **Bounded retries, then escalate (recommended):** retry a small number of fix-and-retest
>     cycles; if still failing, stop, run `/goal clear`, commit what works, and record the blocker
>     in the deferred-items table for human review. Best default — bounds token/time cost.
>   - **Persistent until met:** no retry cap; keep fixing and re-testing until the condition
>     genuinely holds. Only bail via `/goal clear` if the task is provably impossible as specified.
>     Best for well-specified, deterministic, or security-critical work where "give up" isn't
>     acceptable.
>   - **Escalate on first failure:** no self-retry — the moment any check fails, stop and report
>     immediately. Best for regulated/high-stakes codebases where autonomous retries need sign-off.
>   *(Default: Bounded retries, then escalate.)* Record the choice — it's baked into
>   `IMPLEMENTATION_PLAN`'s standing rules and every generated phase workflow script.
> - **Merge review:** Who reviews a phase before it merges to `main`? *(Default: **agents**: the
>   security and design reviewers must pass and the merge commit names their reports, so the founder
>   can review any merge afterwards. **founder**: the phase stops before merge until the founder
>   merges it.)* Record it in `IMPLEMENTATION_PLAN`'s standing rules; the phase script reads it.
> - **Documentation in lockstep:** After *each chunk/phase* of work, auto-update `AGENTS.md`
>   (current status), the `IMPLEMENTATION_PLAN` phase table, `CHANGELOG.md`, and any doc the
>   change touched (ADRs, README index, RUNBOOK) — so docs never lag code? *(Default: yes — a
>   merge isn't done until the docs reflect reality.)*
> - **Evidence for "done":** Confirm the evidence ladder (`code-read < unit < integration <
>   local-browser < staging < prod-live`): nothing is marked ✅ without a level and an artefact,
>   and only a deploy can write `prod-live`. Which level does *this* project's launch gate
>   demand? *(Default: `prod-live` for anything operated; `local-browser` for a prototype.)*
> - **Phase vs Change:** A **Phase** is a gated milestone (plan block, workflow script, evidence
>   table); a **Change** is hotfix-weight (branch + `CHG-xxx` row + CHANGELOG line, no phase
>   block). Agree that single-scope fixes are Changes, never fractional phases? *(Default: yes.)*
> - **Byte budgets:** Living docs carry byte budgets in `.keel/meta.json`; doc-sync auto-archives
>   at breach. Keep the defaults (keystone 12KB, IMPLEMENTATION_PLAN 64KB, ADR index 16KB) or
>   set your own? *(Default: keep.)*
> - **Definition of done:** What gates must be green before any change merges (lint + custom
>   security lint, unit + integration tests, isolation/critical suite, dependency audit)?
> - **Solo vs team:** Solo, small team, or with Claude Code agents? (A solo dev may skip worktrees
>   but still keeps branch-per-feature, tests-with-code, and doc-sync.)

- **Phasing:** What's the natural build order? What must exist before anything else is safe to
  build (foundations, guardrails)? What are the phase boundaries and exit criteria?
- **Environments (→ DEPLOYMENT §1):** Which environments exist or will — local / dev / staging /
  production? For each: host and region, database, where secrets live, who may deploy to it.
  How does a developer run it locally? What's the minimal dev setup?
- **Promotion path (→ DEPLOYMENT §2):** How does a change travel local → staging → prod, and what
  must be true at each hop (which evidence level)? Is there a staging at all, or does local go
  straight to prod — and is that a decision or an accident?
- **Build-time vs runtime config (→ DEPLOYMENT §3):** Which values are baked in at build time
  (public keys, feature flags, `NEXT_PUBLIC_*`-style vars, build args) versus read at runtime?
  Where does each come from per environment? *(Probe this — a test payment key baked into a
  production build is the canonical silent failure, and it is always a build-vs-runtime confusion.)*
- **Deploy (→ DEPLOYMENT §4–§6):** How does code get to production — CI/CD, manual, scripts? Who
  is allowed to run a prod deploy? How do you roll back each component (app, database, static
  assets)? What is the pre-deploy checklist today, even if it lives in someone's head?
- **Live verification (→ DEPLOYMENT §5):** After a deploy, what concrete checks prove it worked —
  a URL, a `curl`, a purchase in test mode, a pixel firing? These become the post-deploy
  checklist that makes "live-verified" a fact rather than a claim.
- **Observability:** How will you know it's healthy — metrics, logs, traces, alerts? What are the
  SLOs that matter? What's the first thing you'd check in an incident?
- **Operations:** Routine ops (backups, migrations, key rotation, scaling)? Likely incident types
  and their first-response steps?
- **Definition of done:** What gates must be green before a change ships (tests, lint, security
  checks, audit)?

---

## Interview anti-patterns to avoid

- **The firehose:** dumping every question at once. Stage them; let answers steer.
- **The script-reader:** asking questions whose answers you already have. Adapt.
- **The stenographer:** writing down whatever you're told without challenge. If an assumption is
  shaky or a scope is unrealistic, push back — that's the value.
- **The over-scoper:** dragging a weekend prototype through a four-persona compliance interview.
  Match depth to tier.
- **The memory-worker:** running the interview from your own recollection instead of reading these
  question banks. Load the reference file for each round — the detail here is the source of truth.
- **The silent-tier-setter:** asserting the ambition tier and moving on. Confirm it with the user;
  it scopes the entire suite.
- **The skipped round:** letting Designer or Delivery/Ops get "inferred from context." Run every
  warranted persona as its own announced round.
- **The late data-origin:** discovering only in round 3 where the data/supply actually comes from.
  Ask it in the Product Manager opener for anything that ingests or matches data.
- **Premature generation:** writing docs before you can describe the product, its users, its shape,
  and its risks without guessing. If you're guessing, ask another question.
