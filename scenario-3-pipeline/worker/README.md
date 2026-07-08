# Worker: pipeline-analyst

**TL;DR:** Three read-only agent tools that turn the Prospects database into
deterministic pipeline analytics — per-stage aging, stalled prospects, and a
ranked next-action queue — so the Pipeline Operator agent never has to
re-derive stage math or prioritization with an LLM on every run.

## What it does

The worker queries the Prospects data source (paginated, capped at 100 merged
rows), parses each row tolerantly (any missing property becomes `null`), and
runs pure, offline-testable analytics over the result. "Today" is always
computed in America/New_York. "Active stages" excludes `Closed Won` and
`Closed Lost`.

## Tools

| Tool key | Inputs (all optional) | Returns |
| --- | --- | --- |
| `getPipelineSnapshot` | `stage`, `dataSourceId` | Per-stage counts plus aging stats (min/median/max days since Last Touch). |
| `getStalledProspects` | `staleDays` (default 7), `stage`, `dataSourceId` | Active-stage rows staler than the threshold, most-stale first, each with `daysSinceTouch` and a `reEngagementAngle`. A row exactly `staleDays` old is not stale. |
| `getNextActions` | `horizonDays` (default 3), `dataSourceId` | Ranked action queue — `reasonCode` priority `TRIGGER_EVENT` > `OVERDUE` > `DUE_SOON` > `GONE_QUIET`, deterministic tiebreaks — each item with a `reason` and a `recommendedAction` sentence, plus the `healthy` list. |

Data source resolution order: per-call `dataSourceId` input, else the
`PROSPECTS_DATA_SOURCE_ID` environment variable, else the tool returns
`{ "error": "..." }`. Every tool returns `{ "error": "..." }` instead of
throwing, so the calling agent can self-correct.

## Project structure

```text
src/
  index.ts     Worker and tool definitions only
  notion.ts    Paginated query helper over notion.dataSources.query
  pipeline.ts  Pure analytics: parsing, staleness, ranking (zero I/O)
test.ts        Offline test suite (fixtures mirror the seeded demo data)
```

## Local development

```zsh
npm install
npm run check   # tsc --noEmit
npm test        # offline suite, no network or credentials needed
```

Optional local invocation. Copy `.env.example` to `.env` first and add a
`NOTION_API_TOKEN` (an internal integration token with access to the Prospects
database) — the injected Notion client needs it to reach the data plane. Deployed
runs under a Custom Agent get this token from the platform automatically.

```zsh
ntn workers exec getNextActions --local -d '{"horizonDays":null,"dataSourceId":null}'
```

Every input field must appear in the payload, using `null` for defaults: the `j`
schema builder marks each field required-and-nullable (the structured-output
contract shared by Anthropic and OpenAI), so omitting a field fails validation.
The agent supplies all fields automatically when it calls a tool.

## Deploy

The orchestrator deploys this worker — do not deploy it from here:

```zsh
ntn workers deploy --name pipeline-analyst
ntn workers env set PROSPECTS_DATA_SOURCE_ID=20592383-f833-4ce6-8f3a-b1e764bc97d0
```

After deploy, the agent calls the tools by key, for example:

```zsh
ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'
```
