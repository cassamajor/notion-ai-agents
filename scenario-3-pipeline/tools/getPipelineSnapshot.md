# Tool: getPipelineSnapshot (pipeline-analyst worker)

- **Tool key:** `getPipelineSnapshot`
- **Worker:** `pipeline-analyst` (connected under the agent's tools; see settings.md)

## When to call it

Second step of every daily run (fills the Pipeline snapshot section of the digest), and whenever the SDR asks how the pipeline looks overall or how a single stage is aging.

## Inputs

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `stage` | string | no | Restrict the snapshot to one exact Stage value, e.g. `"Discovery"`. |
| `dataSourceId` | string | no | Prospects data source override; defaults to the worker's `PROSPECTS_DATA_SOURCE_ID` env (`20592383-f833-4ce6-8f3a-b1e764bc97d0`). |

## Invocation

```
ntn workers exec getPipelineSnapshot -d '{"stage":null,"dataSourceId":null}'
```

Scoped to one stage:

```
ntn workers exec getPipelineSnapshot -d '{"stage":"Discovery","dataSourceId":null}'
```

Every input field must be present in the payload — the worker schema marks each field required-and-nullable (the structured-output contract the `j` schema builder enforces), so pass `null` for any field you are not setting. The agent supplies all fields automatically when it calls the tool.

## Output shape

```
{
  "today": "2026-07-07",
  "totalProspects": 8,
  "stages": [
    {
      "stage": "Discovery",
      "count": 2,
      "aging": { "minDays": 1, "medianDays": 5.5, "maxDays": 10 }
    }
  ]
}
```

`aging` is min/median/max days since Last Touch across the stage's rows; it is `null` when no row in the stage has a Last Touch date. Stages are sorted alphabetically.

## Failure handling

On `{"error": ...}` or a failed command, retry once. If it fails again, compute nothing yourself: fall back to the raw query in the Instructions edge cases and present row counts only, labeled as coming from the raw query.
