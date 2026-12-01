<!--
  Keel template — STUB.md (a document type that does not apply yet)
  =================================================================
  WHAT THIS IS:
    Keeps a document type present when it does not apply yet. One file at the type's
    usual path (e.g. docs/DEPLOYMENT.md). Quote the interview for the reason; take the
    trigger and its id from the "Stubs" table in references/document-catalog.md.
    No other content: a stub never holds record text. One exception: a RUNBOOK stub for a
    system that runs anything keeps the four "Until then" operator lines. When its trigger fires, the full
    template replaces it (`/keel check` reports it as stub-triggered).
  Keep the keel:stub marker; remove only this guide comment.
-->
# {{TITLE}} — {{PROJECT}}

> **Not needed yet.** {{REASON — quote the founder's answer, e.g. "Deployment: none. It is run from a clone of the repo."}}
>
> **Write it when:** {{TRIGGER — e.g. "the project gets a remote environment (a deploy config such as a Dockerfile or fly.toml appears)"}}
>
> **Meanwhile:** {{WHERE THE FACTS LIVE — e.g. "how to run it locally: [COMMANDS.md](COMMANDS.md)"}}

{{RUNBOOK stub only, when anything runs (agents, jobs, a local stack): the actions an operator
needs before the first deploy, one line each with its command or pointer. Delete otherwise.}}
**Until then:**
- Stop everything: {{command}}
- Reset local state: {{command}}
- A gate, test or spend limit trips: {{what the agent does and where it records it}}
- Who decides what an agent may not: {{Human gates in IMPLEMENTATION_PLAN; Open decisions in docs/adr/README.md}}

<!-- keel:stub trigger={{TRIGGER_ID}} -->
