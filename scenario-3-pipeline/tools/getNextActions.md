# Tool: getNextActions (pipeline-analyst worker)

- **Tool key:** `getNextActions`
- **Worker:** `pipeline-analyst` (connected under the agent's tools; see settings.md)

## When to call it

First step of every daily run, and whenever the SDR asks "what should I do next" across the whole pipeline. This is the single source of truth for prioritization — the agent never ranks prospects itself.

## Inputs

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `horizonDays` | number | no (default 3) | A next step due within this many days of today counts as DUE_SOON. |
| `dataSourceId` | string | no | Prospects data source override; defaults to the worker's `PROSPECTS_DATA_SOURCE_ID` env (`20592383-f833-4ce6-8f3a-b1e764bc97d0`). |

## Invocation

```
ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'
```

Every input field must be present in the payload — the worker schema marks each field required-and-nullable (the structured-output contract the `j` schema builder enforces), so pass `null` for any field you are not setting. The agent supplies all fields automatically when it calls the tool.

## Output shape

```
{
  "today": "2026-07-07",
  "horizonDays": 3,
  "actions": [
    {
      "rank": 1,
      "id": "396068cd-a3ec-81ec-80a3-c621e3288818",
      "name": "Nimbus Health",
      "stage": "Proposal",
      "contact": "Priya Raghavan — VP Product",
      "reasonCode": "TRIGGER_EVENT",
      "reason": "Trigger event on record: \"Announced $40M Series B on 2026-07-03\".",
      "recommendedAction": "Reach out to Priya Raghavan — VP Product today and reference the trigger event (\"Announced $40M Series B on 2026-07-03\"); pair it with the open next step: \"Send revised quote with Enterprise AI add-on\".",
      "nextStepDue": "2026-07-09",
      "daysSinceTouch": 2,
      "url": "https://..."
    }
  ],
  "healthy": [ { "id": "...", "name": "...", "stage": "...", "nextStepDue": "..." } ]
}
```

`reasonCode` priority is fixed: `TRIGGER_EVENT` > `OVERDUE` > `DUE_SOON` > `GONE_QUIET`, with deterministic tiebreaks (due date, then staleness, then name). Closed Won and Closed Lost rows never appear. Each active row appears exactly once — in `actions` under its highest-priority reason, or in `healthy`.

## Failure handling

On `{"error": ...}` or a failed command, retry once. If it fails again, follow the worker-unavailable edge case in the Instructions: build a snapshot-only digest from the raw query fallback and make no recommendations or comments.
