# Triggers — Pipeline Operator

## Trigger 1: A property is updated in a database

- **Trigger type:** `A property is updated in a database` (Notion trigger).
- **Filters to set:**
  - Database: `Prospects` (database ID `d2898fd4-8c8b-4ffe-8ae9-036bb1989096`).
  - Property value: `Stage` (fire only when the Stage property changes; ignore edits to other properties).
- **Scenario event:** a prospect moves to a new lifecycle stage — for example the SDR drags Harborline Logistics from Evaluation to Proposal — which changes what the right next action is.
- **What runs when it fires:** the "Stage-change run" section of the Instructions — the agent runs the Prospect Next Action skill for the changed row and, unless the new Stage is Closed Won or Closed Lost, adds one recommendation comment on that row via the Comment On Prospect Row tool.

## Intentionally not used

- `A page is added to a database` (Prospects): new prospects are picked up automatically by the next morning's scheduled digest, and a brand-new row has no touch history for the worker to rank, so a trigger here would add noise without better recommendations.
- `A comment is added to a page` and `A page is removed from a database`: neither event changes what the SDR should do next, and a comment trigger would loop on the agent's own OVERDUE comments.
