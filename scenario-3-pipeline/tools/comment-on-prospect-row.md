# Tool: Comment On Prospect Row (ntn CLI)

Built-in capability — the authenticated `ntn` CLI, available to every Custom Notion AI Agent at
runtime. Uses the Notion public API `POST /v1/comments` endpoint (shape-checked with
`ntn api v1/comments -X POST --docs`).

## When to call it

- Daily run: once on each prospect row whose action item has `reasonCode` = `OVERDUE`, quoting the
  worker's `reason` and `recommendedAction`.
- Stage-change run: once on the row whose Stage changed, with the recommendation from the Prospect
  Next Action skill (unless the new Stage is Closed Won or Closed Lost, in which case do nothing).

Never comment for any other reason, and never comment more than once per row per run.

## Command

```
ntn api v1/comments -X POST -d '{"parent":{"page_id":"396068cd-a3ec-815f-9fd1-ca05197bf1d6"},"rich_text":[{"text":{"content":"Overdue: next step due 2026-07-02, 5 day(s) overdue. Complete the overdue next step today: \"Follow up on 20-seat pilot feedback\"."}}]}'
```

- `-X POST` is required — `v1/comments` also has a GET operation, so the method must be explicit.
- `parent.page_id` — the prospect row's page ID. The example above is the Harborline Logistics row
  (`396068cd-a3ec-815f-9fd1-ca05197bf1d6`), an OVERDUE prospect in the demo data. Use the `id` field
  from the worker's action item for the row you are commenting on.
- `rich_text[].text.content` — the comment text. Keep it to the worker's `reason` and
  `recommendedAction`; do not add urgency language of your own.

## Inputs

| Field | Source | Meaning |
| --- | --- | --- |
| `parent.page_id` | worker action item `id` | The Prospects row to comment on. |
| `rich_text[].text.content` | worker `reason` + `recommendedAction` | The comment body, quoted from tool output. |

## Failure handling

If the comment command fails, retry once. If it fails again, note the un-commented row in the digest
page (or the conversation) and continue — a missing comment never blocks the rest of the run. Never
retry more than once.
