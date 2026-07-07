# Scenario 3 package — The Automated Pipeline

- **Folder:** `scenario-3-pipeline`
- **Agent name:** Pipeline Operator

## Challenge brief (verbatim)

> You're managing 30 prospective customers across different stages of the customer lifecycle.
> Some need a follow up, some have gone quiet, some just hit a trigger that means now is the
> right time to reach out. Build an agent that keeps track of where every prospect stands and
> tells you what to do next.

## Design guidance

- **Backing data:** the Prospects database in the demo workspace (8 seeded prospects standing in
  for the brief's 30, spread across stages with deliberately interesting aging, due-date, and
  trigger-event distribution).
- **Custom worker (this scenario ships real code):** `pipeline-analyst`, located at
  `scenario-3-pipeline/worker/`. Three read-only agent tools:
  - `getPipelineSnapshot(stage?, dataSourceId?)` — per-stage counts + aging stats (min/median/max
    days since Last Touch).
  - `getStalledProspects(staleDays? = 7, stage?, dataSourceId?)` — active-stage rows staler than
    the threshold, most-stale first, each with days-since-touch and a re-engagement angle.
  - `getNextActions(horizonDays? = 3, dataSourceId?)` — ranked action queue: trigger-event rows
    first, then overdue next steps, then due-soon, then gone-quiet; each with a reason code and a
    recommended action sentence.
  - Data source ID comes from worker env `PROSPECTS_DATA_SOURCE_ID` (overridable per call).
  - The deterministic computation lives in the worker on purpose: stage-aging and prioritization
    should not be re-derived by an LLM on every run.
- **Triggers:** Notion — "a property is updated in a database" on Prospects filtered to `Stage`
  (stage changes re-evaluate next actions).
- **Schedule:** daily digest at 08:00 America/New_York.
- **Tools (ntn-based, besides the worker):** create the "Pipeline Digest — {date}" page; add a
  comment on prospect rows with overdue next steps.
- **Connectors (optional):** Slack — post the digest to a channel.
- **Skills:** `daily-pipeline-digest` (turn `getNextActions` output into the digest page —
  sections: Do today / Watch / Healthy; every item justified by tool output);
  `prospect-next-action` (single-prospect deep-dive on demand).
- **Boundaries:** the agent never changes `Stage` itself — it recommends; every recommendation
  must be justified by worker tool output, not vibes.
- **Done:** a "Pipeline Digest — {date}" page exists by 08:15 with every action item traceable to
  a worker tool result.
