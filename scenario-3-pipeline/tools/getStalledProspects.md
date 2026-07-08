# Tool: getStalledProspects (pipeline-analyst worker)

- **Tool key:** `getStalledProspects`
- **Worker:** `pipeline-analyst` (connected under the agent's tools; see settings.md)

## When to call it

During the daily run when a GONE_QUIET digest line needs more context (staleness figures and a re-engagement angle), and whenever the SDR asks who has gone quiet or which prospects are stalled.

## Inputs

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `staleDays` | number | no (default 7) | Staleness threshold. A prospect is stalled only when days since Last Touch is strictly greater than this — a row exactly `staleDays` old is not stale. |
| `stage` | string | no | Restrict to one exact Stage value, e.g. `"Evaluation"`. |
| `dataSourceId` | string | no | Prospects data source override; defaults to the worker's `PROSPECTS_DATA_SOURCE_ID` env (`20592383-f833-4ce6-8f3a-b1e764bc97d0`). |

## Invocation

```
ntn workers exec getStalledProspects -d '{"staleDays":7,"stage":null,"dataSourceId":null}'
```

Every input field must be present in the payload — the worker schema marks each field required-and-nullable (the structured-output contract the `j` schema builder enforces), so pass `null` for any field you are not setting. The agent supplies all fields automatically when it calls the tool.

## Output shape

```
{
  "today": "2026-07-07",
  "staleDays": 7,
  "stalled": [
    {
      "id": "396068cd-a3ec-813a-8f40-d01b10ff2124",
      "name": "Brightside Robotics",
      "stage": "Contacted",
      "contact": "Tom Alvarez — COO",
      "lastTouch": "2026-06-20",
      "daysSinceTouch": 17,
      "nextStep": null,
      "nextStepDue": null,
      "reEngagementAngle": "No open thread on record — restart with a short value recap for Tom Alvarez — COO.",
      "url": "https://..."
    }
  ]
}
```

Results are most-stale first. Only active stages appear (Closed Won and Closed Lost are excluded). Rows with no Last Touch date are skipped because staleness is undefined for them.

## Failure handling

On `{"error": ...}` or a failed command, retry once. If it fails again, omit staleness detail from the digest rather than estimating it — staleness figures must come from this tool, never from your own date math.
