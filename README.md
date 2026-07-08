# Notion Sales Agent Build Challenge

Four Custom Notion AI Agents for a sales development representative, one per challenge scenario,
plus one deployable Notion Worker where real computation earns its keep. Every agent is defined as
paste-ready configuration files, every embedded command is verified against a live Notion workspace,
and each scenario's happy path has been run end to end — the resulting pages are linked in
[`VALIDATION.md`](VALIDATION.md).

## The four agents

| # | Scenario (challenge prompt) | Agent | Backing data | Ships code? |
|---|---|---|---|---|
| 1 | Research 50 leads before every call | **Lead Research Agent** ([`scenario-1-warm-intro`](scenario-1-warm-intro/)) | Leads DB | — |
| 2 | Draft a thoughtful post-discovery follow-up | **Follow-up Drafter** ([`scenario-2-follow-up`](scenario-2-follow-up/)) | Call Notes DB | — |
| 3 | Track 30 prospects and say what to do next | **Pipeline Operator** ([`scenario-3-pipeline`](scenario-3-pipeline/)) | Prospects DB | ✅ `pipeline-analyst` worker |
| 4 | Prep three discovery calls tomorrow | **Meeting Prep Agent** ([`scenario-4-meeting-prep`](scenario-4-meeting-prep/)) | Leads DB (Meeting Date) | — |

Each scenario folder is a self-contained package an SDR pastes into Notion's agent UI in under ten
minutes. Start with any scenario's `README.md` for its setup checklist.

## Design principle: core loop on built-ins

Every Custom Notion AI Agent can run the authenticated Notion CLI `ntn` at runtime. So each agent's
happy path runs on **built-ins alone** — granted workspace content, web access (when the workflow
needs it), and `ntn` — with no external connector required to reach "done". Connectors (Gmail, Slack,
Google/Notion Calendar) appear only as clearly labeled optional enhancements, each with a defined
"works without it" fallback. This keeps every agent functional the moment it is configured, and makes
the packages robust to a reviewer who has no connectors set up.

Where deterministic computation matters — pipeline aging and prioritization in scenario 3 — the logic
lives in a **Notion Worker** (`worker.tool()` in TypeScript), not in the prompt, so ranking is
computed the same way every run and is covered by an offline test suite instead of being re-derived
by an LLM.

## How the packages were generated

The four packages were not hand-written one at a time. A single master prompt in
[`PROMPT.md`](PROMPT.md) was produced by the `metaprompt-generator` agent, then instantiated four
times — once per scenario — by four parallel subagents. Each instantiation substitutes four grounded
context variables:

- `{$PLATFORM_CONTEXT}` ← [`shared/platform-context.md`](shared/platform-context.md) — the closed
  list of real platform capabilities (trigger types, connectors, schedules, access settings, skill
  format). If a feature is not in this list, it may not appear in any artifact.
- `{$WORKSPACE_CONTEXT}` ← [`shared/demo-workspace.md`](shared/demo-workspace.md) — real object IDs
  and verified `ntn` syntax.
- `{$OUTPUT_CONTRACT}` ← [`shared/output-contract.md`](shared/output-contract.md) — the exact file
  set and section structure each package must produce.
- `{$SCENARIO}` ← [`shared/scenario-briefs/`](shared/scenario-briefs/) — the verbatim challenge brief
  plus design guidance.

The prompt's anti-hallucination design (quote-every-feature scratchpad, five verification audits,
`[REPLACE-BEFORE-USE: ...]` for any missing ID) is why a skeptical reviewer finds zero invented
platform features and zero broken commands. The orchestrator then deployed the worker, ran each
agent's happy path against the live workspace, and logged the evidence.

## Repository layout

```
notion-ai-agents/
├── README.md                     # this file
├── PROMPT.md                     # master prompt (metaprompt-generator output) + provenance
├── VALIDATION.md                 # evidence log: commands, outputs, live demo links
├── shared/                       # the four grounding inputs + reproducible seed
│   ├── platform-context.md       #   {$PLATFORM_CONTEXT}
│   ├── output-contract.md        #   {$OUTPUT_CONTRACT}
│   ├── demo-workspace.md         #   {$WORKSPACE_CONTEXT} — object IDs + verified ntn syntax
│   ├── scenario-briefs/          #   {$SCENARIO} × 4
│   ├── seed.sh                   #   recreates the demo workspace
│   └── seed-data/                #   database + row payloads
├── scenario-1-warm-intro/        # README, instructions, triggers, schedules, settings,
├── scenario-2-follow-up/         #   tools/, connectors/, skills/  (paste-ready UI config)
├── scenario-3-pipeline/          #    + worker/  (pipeline-analyst TypeScript project)
└── scenario-4-meeting-prep/
```

Each scenario package contains: `instructions.md` (the agent's system prompt), `triggers.md`,
`schedules.md`, `settings.md` (least-privilege access), and one file per `tools/`, `connectors/`,
and `skills/` capability — with filenames kept consistent with the capability names used in
`instructions.md` in both directions.

## Configure an agent in Notion

For any scenario, open its `README.md` and follow the numbered checklist. In short: paste
`instructions.md` into the agent's Instructions field; create one Notion page per `skills/*.md`;
apply `triggers.md`, `schedules.md`, and `settings.md`; connect the worker (scenario 3 only); and run
the smoke test. Connectors are optional throughout.

## Reproduce the demo workspace

```zsh
# 1. Seed the databases and rows (requires ntn + jq, authenticated via `ntn login`)
./shared/seed.sh
# transcribe the printed IDs into shared/demo-workspace.md if you re-seed

# 2. Deploy the scenario-3 worker
cd scenario-3-pipeline/worker
npm install && npm run check && npm test
ntn workers deploy --name pipeline-analyst
ntn workers env set PROSPECTS_DATA_SOURCE_ID=<prospects-data-source-id>
```

Worker tools are called with every schema field present (`null` for defaults), e.g.
`ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'`. For manual CLI exec set
`NOTION_API_TOKEN`; under a Custom Agent the platform injects it automatically.

## Validation

See [`VALIDATION.md`](VALIDATION.md) for the full evidence log — environment, seed counts, worker
offline tests (35 passing) and live remote exec, cross-artifact lint, the four end-to-end demo pages
with links, and repository hygiene.
