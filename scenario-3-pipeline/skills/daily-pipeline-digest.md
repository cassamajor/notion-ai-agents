# Daily Pipeline Digest

## Goal

Turn the `getNextActions` and `getPipelineSnapshot` worker outputs into one dated digest page that
tells the SDR exactly what to do today, what to watch, and what is healthy — with every action item
traceable to a worker result, so the SDR can trust it without re-checking the pipeline.

## Inputs

- `getNextActions` output — the ranked `actions` list (each with `rank`, `name`, `stage`,
  `contact`, `reasonCode`, `reason`, `recommendedAction`, `nextStepDue`, `daysSinceTouch`) and the
  `healthy` list. Get it with:

  ```
  ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'
  ```

- `getPipelineSnapshot` output — per-stage `count` and `aging` (min/median/max days since Last
  Touch). Get it with:

  ```
  ntn workers exec getPipelineSnapshot -d '{"stage":null,"dataSourceId":null}'
  ```

- Optionally, `getStalledProspects` output for extra re-engagement detail on a GONE_QUIET line.

## Instructions

1. Call `getNextActions`. If it returns `{"error": ...}`, retry once, then follow the
   worker-unavailable edge case in the agent Instructions.
2. Call `getPipelineSnapshot` for the snapshot section.
3. Build the Do today list from every action whose `reasonCode` is `TRIGGER_EVENT` or `OVERDUE`, in
   the order returned. For each, write one line: prospect name, the `reason`, and the
   `recommendedAction`, all quoted from the tool output.
4. Build the Watch list from every action whose `reasonCode` is `DUE_SOON` or `GONE_QUIET`, in the
   order returned, one line each with `reason` and `recommendedAction`.
5. Build the Healthy list from the `healthy` array — just names and `nextStepDue` (or `(none on
   record)` when null). If `healthy` is empty, write "None — every active prospect needs attention."
6. Build the Pipeline snapshot from `getPipelineSnapshot`: one row per stage with count and aging.
7. If `actions` is empty, write "No actions today" in Do today and Watch and still fill Healthy and
   the snapshot.

## Output format

```
# Pipeline Digest — {YYYY-MM-DD}

## Do today
- {Prospect} — {reason} Recommended: {recommendedAction}

## Watch
- {Prospect} — {reason} Recommended: {recommendedAction}

## Healthy
- {Prospect} — next step due {nextStepDue}

## Pipeline snapshot
| Stage | Count | Days since touch (min / median / max) |
| --- | --- | --- |
| {Stage} | {count} | {min} / {median} / {max} |
```

## Quality bar

- Every Do today and Watch line names a `reasonCode`-backed `reason` and `recommendedAction` copied
  from worker output — no urgency or recommendation the tools did not produce.
- Do today contains exactly the TRIGGER_EVENT and OVERDUE items; Watch contains exactly the DUE_SOON
  and GONE_QUIET items; every active prospect appears once across Do today, Watch, and Healthy.
- The page title date and any "today" reference are in America/New_York.
- The snapshot stage counts sum to `totalProspects` from `getPipelineSnapshot`.

## Constraints

- Never invent a priority, staleness figure, or recommendation; if a value is missing, render
  `(none on record)`, never a guess.
- Never change any prospect property; this skill only reads worker output and writes the digest page.
- Write the digest only under the Command Center page (`396068cd-a3ec-81b4-9b59-ecdd3e36eaa5`); if a
  digest for today already exists, do not create a duplicate.
