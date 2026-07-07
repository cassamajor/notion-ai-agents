# Triggers — Lead Research Agent

Two Notion triggers are combined on this agent. Both fire the same core workflow from the Instructions (query Status = New, research, create brief, flip Status).

## Trigger 1: A page is added to a database

- Trigger type: `A page is added to a database` (Notion trigger).
- Filter: restrict runs to the **Leads** database — `eca5cb32-6426-4a3a-9541-e152509bdf6b`.
- Scenario event: an SDR (or an import) adds a brand-new lead row.
- When it fires: the agent runs the full core workflow in the Instructions, confirming the new row has Status = New via the step 1 query before researching it.

## Trigger 2: A property is updated in a database

- Trigger type: `A property is updated in a database` (Notion trigger).
- Filters: restrict runs to the **Leads** database — `eca5cb32-6426-4a3a-9541-e152509bdf6b` — and to the property value **Status = New**.
- Scenario event: rows imported or created earlier whose Status is only set to New after import, and leads manually reset to New for re-research.
- When it fires: the agent runs the same core workflow; the step 1 query naturally picks up the updated row.

## Intentionally not used

- Mail triggers (for example `New email received`): inbound email is only an optional Gmail enhancement in this design, so the core loop must not depend on a mail event.
- Slack, Calendar, and page-removed triggers: no part of the workflow starts from those events.
