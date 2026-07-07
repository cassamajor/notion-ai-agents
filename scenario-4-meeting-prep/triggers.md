# Triggers — Meeting Prep Agent

The primary path is the daily schedule (see `schedules.md`). Triggers cover meetings scheduled or moved after the evening run, so nothing slips through.

## Trigger 1 (core): A property is updated in a database

- **Trigger type:** `A property is updated in a database` (Notion trigger).
- **Filters to set:**
  - Database: `Leads` (`eca5cb32-6426-4a3a-9541-e152509bdf6b`)
  - Property value: `Meeting Date`
- **Scenario event:** an SDR books or reschedules a discovery call by setting a lead's Meeting Date.
- **What runs:** the full core workflow from `instructions.md` — if the updated Meeting Date is not tomorrow the step 2 query simply returns no new obligation, and if it is tomorrow the agent regenerates a complete prep page covering all of tomorrow's meetings.

## Trigger 2 (optional, connector-dependent): Event created

- **Trigger type:** `Event created` (Calendar trigger).
- **Filters to set:** none.
- **Scenario event:** a real calendar invite for a discovery call lands on the connected calendar (Google Calendar or Notion Calendar — see `connectors/`).
- **What runs:** the same full core workflow; the calendar event is the signal, but the Leads Meeting Date query in step 2 remains the source of truth unless a calendar connector is connected (see `connectors/google-calendar.md` and `connectors/notion-calendar.md`).
- **Note:** configure this trigger only after connecting a calendar connector; without one there is no calendar to observe, and the agent works fully without this trigger.

## Intentionally not used

- `A page is added to a database`: a brand-new lead rarely has a Meeting Date yet, and when one is set later Trigger 1 catches it anyway.
- Slack and Mail triggers: meeting scheduling in this workflow is expressed through the Meeting Date property, not chat or email, so these would only add noise.
