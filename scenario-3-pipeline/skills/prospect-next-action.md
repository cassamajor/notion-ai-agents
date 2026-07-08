# Prospect Next Action

## Goal

Give a single prospect a clear, worker-justified recommendation for what to do next — used on a
stage change or when the SDR asks about one prospect by name — without re-deriving urgency by hand.

## Inputs

- The prospect's name or row ID (from the stage-change trigger, or the SDR's question).
- `getNextActions` output, which contains one entry per active prospect in either `actions` or
  `healthy`:

  ```
  ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'
  ```

- Optionally, `getStalledProspects` for extra staleness detail if the prospect is GONE_QUIET:

  ```
  ntn workers exec getStalledProspects -d '{"staleDays":7,"stage":null,"dataSourceId":null}'
  ```

## Instructions

1. Call `getNextActions`. If it returns `{"error": ...}`, retry once, then report the worker is
   unavailable and stop — do not estimate a recommendation yourself.
2. Find the prospect by matching `name` (or `id`) in the `actions` list first, then the `healthy`
   list. If no row matches, say the lookup was empty; if several match, list the candidate names and
   ask which one.
3. If the prospect is in `actions`, report its `reasonCode`, `reason`, and `recommendedAction`
   verbatim, plus its `stage` and `nextStepDue`.
4. If the prospect is in `healthy`, report that no action is needed inside the horizon and give its
   `nextStepDue` (or `(none on record)`).
5. If the prospect is GONE_QUIET and the SDR wants more, call `getStalledProspects` and add its
   `daysSinceTouch` and `reEngagementAngle`.

## Output format

```
Prospect: {name} — {stage}
Status: {reasonCode, or "Healthy — no action inside the horizon"}
Why: {reason}
Do next: {recommendedAction}
Next step due: {nextStepDue or "(none on record)"}
```

## Quality bar

- The reported `reasonCode`, `reason`, and `recommendedAction` are copied from `getNextActions`
  output for that exact prospect — never authored by the agent.
- An empty or ambiguous lookup is stated as such, with candidate names when ambiguous.
- Any date shown is in America/New_York, matching the worker's `today`.

## Constraints

- Never change the prospect's Stage or any other property — this skill recommends only.
- Never state a recommendation the worker did not produce; if the worker is unavailable, say so.
- On a stage change into Closed Won or Closed Lost, produce no recommendation — that is a complete,
  no-op result.
