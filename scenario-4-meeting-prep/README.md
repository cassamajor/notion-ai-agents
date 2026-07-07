# Scenario 4 — The Meeting Prep (Meeting Prep Agent)

Every evening at 5:00 PM America/New_York, the Meeting Prep Agent finds every lead with a meeting scheduled for tomorrow, researches each executive and their company, and publishes one consolidated `Meeting Prep — {date}` page under the Sales Agent Command Center. Each meeting gets a business overview, the exec's likely challenges, five discovery questions in priority order, and the landmines to avoid. A trigger on the Leads database catches meetings booked after the evening run.

## Challenge brief (verbatim)

> You have three discovery calls tomorrow with executives you've never met. You need to walk in
> knowing their business, their likely challenges, and the right questions to ask. Build an agent
> that preps you for every call without spending hours on research.

## Architecture at a glance

- **Data in:** the Leads database (`eca5cb32-6426-4a3a-9541-e152509bdf6b`, data source `081faa30-0d56-4053-a3be-702e7c026f88`), queried via the built-in ntn CLI for rows with `Meeting Date` = tomorrow; each lead's page body (any existing Research Brief is reused); the public web.
- **Reasoning:** the Exec Meeting Brief skill, applied once per meeting.
- **Output:** exactly one `Meeting Prep — {date}` page per run, created as a child of the Sales Agent Command Center page (`396068cd-a3ec-81b4-9b59-ecdd3e36eaa5`). Zero meetings tomorrow = no page, run still done.

## Notion UI configuration checklist (under ten minutes)

1. Create a new Custom Notion AI Agent named `Meeting Prep Agent`.
2. **Instructions field:** paste the entire contents of `instructions.md`.
3. **Skills:** create one Notion page titled `Exec Meeting Brief`, paste the entire contents of `skills/exec-meeting-brief.md` into it, and attach it to the agent as a skill.
4. **Triggers:** add the Notion trigger `A property is updated in a database`; set its filters to database `Leads` (`eca5cb32-6426-4a3a-9541-e152509bdf6b`) and property `Meeting Date`, exactly as specified in `triggers.md` (Trigger 1). Skip Trigger 2 unless you connect a calendar connector later.
5. **Schedule:** add a schedule with frequency `Every day`, time `5:00 PM`, timezone `America/New_York`, per `schedules.md`.
6. **Access settings — Notion content:** grant exactly two items per `settings.md`: the `Leads` database and the `Sales Agent Command Center` page.
7. **Access settings — Web access:** turn ON, per `settings.md`.
8. **Smoke test:** run the agent manually once. A successful first run queries the Leads data source, finds the three demo leads with Meeting Date `2026-07-08` (Maya Chen, Derek Okafor, Priya Raghavan), and creates one page titled `Meeting Prep — 2026-07-08` under the Sales Agent Command Center containing three H2 sections, each with all four brief parts filled in.

## Demo walkthrough (real workspace objects)

1. Seeded state: three Leads rows carry `Meeting Date` = 2026-07-08 — Maya Chen (`396068cd-a3ec-8101-92db-ff520287ab27`), Derek Okafor (`396068cd-a3ec-814e-b0cf-fbfa703be7d6`), and Priya Raghavan (`396068cd-a3ec-813d-b663-fb15d594b08a`) — standing in for the brief's three discovery calls.
2. At 5:00 PM on 2026-07-07 (or on a manual run), the agent runs `ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 --filter '{"property":"Meeting Date","date":{"equals":"2026-07-08"}}' --json` and gets exactly those three rows (verified live on 2026-07-07).
3. It reads each lead's page (`ntn pages get <lead id>`), reuses any Research Brief found in the body, and applies the Exec Meeting Brief skill per lead with web research filling the gaps.
4. It creates `Meeting Prep — 2026-07-08` under the Command Center (`396068cd-a3ec-81b4-9b59-ecdd3e36eaa5`) with three alphabetized sections: Derek Okafor — Harborline Logistics, Maya Chen — Lumenflow, Priya Raghavan — Nimbus Health.
5. Trigger demo: set `Meeting Date` = 2026-07-08 on another lead (for example Tom Alvarez, `396068cd-a3ec-8142-acb5-c075c734a92c`); Trigger 1 fires and the agent creates a fresh four-meeting page marked as superseding the earlier one. The design scales unchanged from 3 meetings to any day's full load.

## File map

| Path | What it is | Where it goes in the UI |
| --- | --- | --- |
| `README.md` | This runbook | Not pasted anywhere |
| `instructions.md` | Paste-ready system prompt | Agent Instructions field |
| `triggers.md` | Trigger types + filters | Agent trigger configuration |
| `schedules.md` | Daily 17:00 schedule | Agent schedule configuration |
| `settings.md` | Access grants, web access | Agent access settings |
| `tools/ntn-cli.md` | Verified ntn commands the agent runs | Reference while configuring; commands are already embedded in instructions and the skill |
| `connectors/google-calendar.md` | Optional Google Calendar enhancement | Connector settings, only if adopted |
| `connectors/notion-calendar.md` | Optional Notion Calendar enhancement | Connector settings, only if adopted |
| `skills/exec-meeting-brief.md` | The per-meeting brief skill | A Notion page attached to the agent as a skill |

No worker tools exist for this scenario, so there is no `worker/` content here.

## Before you start

There are no `[REPLACE-BEFORE-USE: ...]` placeholders in this package. Every object ID is a real, verified ID from the live demo workspace.

## Design notes

- No feature substitutions were required: every trigger, schedule option, connector, and access setting used here appears in the platform's documented capability list.
- The scenario's calendar path is intentionally optional: the Calendar trigger `Event created` only functions with a calendar connector, so it is documented as Trigger 2 and in `connectors/`, while the schedule plus the `Meeting Date` property trigger carry the happy path on built-ins alone.
- The `Meeting Date` property is date-only, so the default prep page omits meeting times; connecting Google Calendar or Notion Calendar adds them.
