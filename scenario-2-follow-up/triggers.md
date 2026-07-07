# Triggers — Follow-up Drafter

Two Notion triggers, combined on the one agent. No schedule (see schedules.md).

## Trigger 1: A property is updated in a database

- **Trigger type (set exactly):** A property is updated in a database
- **Filters (set exactly):**
  - Database: Call Notes (ID 31c7c94e-cad6-4512-a033-e5c47c3e9969)
  - Property value: Follow-up Status equals "Needs Draft"
- **Scenario event:** the SDR finishes writing up a discovery call and sets the note's Follow-up Status to "Needs Draft" — the signal that the note is ready to become a follow-up.
- **What runs:** the full core workflow in instructions.md (steps 1-7) with the updated row as the triggering page.

This is the primary path. Filtering on the property value means the agent only fires on the "Needs Draft" flip — not on every edit to the database — and because the workflow's last write sets the same property to "Drafted", a completed run can never re-trigger itself.

## Trigger 2: A comment is added to a page

- **Trigger type (set exactly):** A comment is added to a page
- **Filters (set exactly):**
  - Database: Call Notes (ID 31c7c94e-cad6-4512-a033-e5c47c3e9969)
  - Keyword: "draft the follow-up"
- **Scenario event:** the SDR wants a draft on demand and comments "draft the follow-up" on a call note — a manual nudge that works even if the status was never flipped.
- **What runs:** the full core workflow in instructions.md (steps 1-7) with the commented page as the triggering page; step 3 still requires Follow-up Status = "Needs Draft", so a nudge on an already-drafted note is a safe no-op.

## Intentionally not used

- Mail triggers ("New email received" etc.): follow-ups here start from call notes inside Notion, not from inbound email, so a mail trigger would fire on the wrong signal.
