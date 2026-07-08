# Scenario 3 — Pipeline Operator

A Custom Notion AI Agent that keeps track of where every prospect stands and tells the SDR what to
do next. It reads the Prospects database through a deployed Notion Worker (`pipeline-analyst`) that
does the deterministic pipeline math — stage aging, staleness, and a ranked next-action queue — so
prioritization is computed the same way every run instead of being re-guessed by an LLM.

Each morning the agent publishes a dated **Pipeline Digest** page (Do today / Watch / Healthy /
Pipeline snapshot) under the Command Center, and drops a comment on every prospect whose next step
is overdue. When a prospect's Stage changes, it re-evaluates just that prospect and comments its new
recommendation. The agent recommends but never edits pipeline data — the SDR stays in control of
every Stage and next step.

## Challenge problem statement

> You're managing 30 prospective customers across different stages of the customer lifecycle. Some
> need a follow up, some have gone quiet, some just hit a trigger that means now is the right time
> to reach out. Build an agent that keeps track of where every prospect stands and tells you what
> to do next.

## Architecture at a glance

```
Prospects database ──> pipeline-analyst worker ──> ranked actions + snapshot ──> Daily Pipeline
(data source            (getNextActions,            (reasonCode, reason,          Digest page +
 20592383-…)             getStalledProspects,        recommendedAction)            OVERDUE comments
                         getPipelineSnapshot)
```

Backing database: **Prospects** (`d2898fd4-8c8b-4ffe-8ae9-036bb1989096`, data source
`20592383-f833-4ce6-8f3a-b1e764bc97d0`). Reasoning: the worker classifies each active prospect into
one bucket — `TRIGGER_EVENT` > `OVERDUE` > `DUE_SOON` > `GONE_QUIET` — and the agent renders those
into the digest. Output: a `Pipeline Digest — {date}` page under the Command Center, plus comments
on overdue rows.

## Deploy the worker first

The agent cannot run until the worker is deployed and connected. This is done once (the orchestrator
handles it for the demo):

```
cd worker
npm install
npm run check      # tsc --noEmit — must be clean
npm test           # offline suite — must be all green
ntn workers deploy --name pipeline-analyst
ntn workers env set PROSPECTS_DATA_SOURCE_ID=20592383-f833-4ce6-8f3a-b1e764bc97d0
```

See `worker/README.md` for the full worker reference.

## Notion UI configuration checklist

Under ten minutes once the worker above is deployed:

1. **Create the agent** and open its configuration.
2. **Instructions** — paste the full contents of `instructions.md` into the agent's Instructions
   field.
3. **Skills** — create two Notion pages and paste one skill each: `skills/daily-pipeline-digest.md`
   and `skills/prospect-next-action.md`. Add both as the agent's Skills.
4. **Tools (worker)** — under the agent's tools, connect the deployed `pipeline-analyst` worker so
   its three tool keys (`getPipelineSnapshot`, `getStalledProspects`, `getNextActions`) are
   available. See `tools/getPipelineSnapshot.md`, `tools/getStalledProspects.md`,
   `tools/getNextActions.md`.
5. **Access** — apply `settings.md`: grant the Prospects database and the Command Center page, leave
   Web access **OFF**, and grant no other content.
6. **Triggers** — apply `triggers.md`: add the Notion trigger *A property is updated in a database*
   on Prospects, filtered to the `Stage` property.
7. **Schedule** — apply `schedules.md`: every day at 8:00 AM, America/New_York.
8. **Slack (optional)** — only if you want the digest echoed to Slack, follow `connectors/slack.md`
   and set the channel in `settings.md`.
9. **Smoke test** — run the agent manually. A successful first run creates a `Pipeline Digest —
   {today}` page under the Command Center whose Do today section lists the two trigger-event
   prospects (Nimbus Health, Copperfield Studios) first, and adds a comment on the two overdue rows
   (Harborline Logistics, Atlas Ledger).

## Demo walkthrough

With the seeded workspace ("today" = 2026-07-07):

```
ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'
```

returns seven ranked actions — Nimbus Health and Copperfield Studios (TRIGGER_EVENT) first, then
Harborline Logistics and Atlas Ledger (OVERDUE), then Lumenflow and Quill & Query (DUE_SOON), then
Brightside Robotics (GONE_QUIET).

```
ntn workers exec getStalledProspects -d '{"staleDays":7,"stage":null,"dataSourceId":null}'
```

returns exactly three stalled rows, most-stale first: Brightside Robotics (17d), Harborline
Logistics (13d), Atlas Ledger (10d). The agent turns the first result into the digest and comments
on the two OVERDUE rows.

## File map

| Path | What it is | Where it goes in the UI |
| --- | --- | --- |
| `README.md` | This runbook | — |
| `instructions.md` | Agent system prompt | Instructions field |
| `triggers.md` | Stage-update trigger | Triggers |
| `schedules.md` | Daily 8:00 AM digest | Schedule |
| `settings.md` | Access scope, web off, worker + Slack | Access settings |
| `tools/getPipelineSnapshot.md` | Worker tool reference | Tools (worker) |
| `tools/getStalledProspects.md` | Worker tool reference | Tools (worker) |
| `tools/getNextActions.md` | Worker tool reference | Tools (worker) |
| `tools/create-pipeline-digest-page.md` | `ntn` page-create usage | Built-in (`ntn` CLI) |
| `tools/comment-on-prospect-row.md` | `ntn` comment usage | Built-in (`ntn` CLI) |
| `skills/daily-pipeline-digest.md` | Digest-building skill | Skills page |
| `skills/prospect-next-action.md` | Single-prospect skill | Skills page |
| `connectors/slack.md` | Optional Slack echo | Connectors |
| `worker/` | `pipeline-analyst` TypeScript worker | Deployed via `ntn workers deploy` |

## Before you start

One placeholder, only if you enable Slack: `settings.md` contains `[REPLACE-BEFORE-USE: name of the
Slack channel that should receive the morning digest]`. Replace it with your channel name, or ignore
it if you leave Slack disabled. No other placeholders; every object ID above is a real workspace ID.

## Design notes

- **No invented features.** Every trigger, schedule, connector, and setting is drawn from the
  platform capability list; no substitutions were needed.
- **Two built-in `ntn` tools instead of one.** The page-create and comment operations are documented
  as separate capability files (`create-pipeline-digest-page.md`, `comment-on-prospect-row.md`)
  because the agent uses them at different workflow steps for different destinations; both are the
  built-in `ntn` CLI, not additional connectors.
- **Web access OFF.** Everything the agent needs is in the Prospects database and the worker output,
  so this is a strictly internal workflow.
- **Determinism lives in the worker.** Ranking and staleness are computed in TypeScript with an
  offline test suite (`worker/test.ts`) that mirrors the seeded distribution, so the agent never has
  to justify a priority the code did not produce.
