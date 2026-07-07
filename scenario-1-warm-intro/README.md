# Lead Research Agent — Scenario 1: The Warm Intro

## What this agent does

The Lead Research Agent watches the Leads database and makes sure no SDR ever walks into a call cold. Whenever a lead lands with Status = New — added by hand, imported in bulk, or reset for re-research — the agent researches the company on the web and writes a one-page "Research Brief — {Lead}" as a child page of the lead's own row.

Each brief covers five things: a snapshot of what the company does, what changed there recently (with source links), why Notion matters to them right now, three concrete talking points, and any risk flags. When the brief exists, the agent flips the lead's Status to Brief Ready, so the Leads board itself shows exactly which calls are prepped.

The whole loop runs on built-ins: the granted Leads database, web access, and the authenticated `ntn` CLI. A Gmail connector is available as a purely optional enhancement.

## Challenge problem statement (verbatim)

> You have a list of 50 customer leads. Before you schedule a meeting you want to know what they
> do, what's changed at the company recently, and why Notion might matter to them right now.
> Build an agent that does that research for you and surfaces what you need before every call.

## Architecture at a glance

- **Data in:** rows of the Leads database (database `eca5cb32-6426-4a3a-9541-e152509bdf6b`, data source `081faa30-0d56-4053-a3be-702e7c026f88`) with Status = New, plus public web research.
- **Reasoning:** the Research Lead Brief skill turns row properties + web findings into a five-section brief; the ntn CLI tool reference defines every command the agent runs.
- **Outputs:** one "Research Brief — {Lead}" child page under each lead's row, and that row's Status flipped to Brief Ready. Nothing else is ever written.

## Notion UI configuration checklist (under ten minutes)

1. Create a new Custom Notion AI Agent named **Lead Research Agent**.
2. **Instructions field:** paste the entire contents of `instructions.md`.
3. **Skills:** create one standard Notion page titled "Research Lead Brief", paste the entire contents of `skills/research-lead-brief.md` into it, and attach it to the agent as a skill.
4. **Triggers:** add the two Notion triggers exactly as specified in `triggers.md` — "A page is added to a database" filtered to the Leads database, and "A property is updated in a database" filtered to the Leads database with property value Status = New.
5. **Schedule:** add the recurring schedule from `schedules.md` — every day, 7:00 AM, America/New_York.
6. **Access settings:** apply `settings.md` — grant the Leads database (`eca5cb32-6426-4a3a-9541-e152509bdf6b`) as Notion content, turn Web access ON, configure no Slack channels and no worker tools.
7. **Optional:** connect the Gmail connector per `connectors/gmail.md`. Skip freely; nothing depends on it.
8. **Smoke test:** in the Leads database, the seeded rows for Maya Chen, Tom Alvarez, and Sofia Marek have Status = New. Start a run (or wait for the 7:00 AM sweep). Success looks like: each of those three rows gains a child page titled "Research Brief — {Name}" with the five headings Snapshot / What changed recently / Why Notion now / Talking points / Risk flags, and each row's Status reads Brief Ready. Leads already past New (Priya Raghavan, Derek Okafor, Jonah Fields) are untouched.

## Demo walkthrough (seeded workspace, today = 2026-07-07)

1. Three seeded leads carry Status = New: Maya Chen (`396068cd-a3ec-8101-92db-ff520287ab27`), Tom Alvarez (`396068cd-a3ec-8142-acb5-c075c734a92c`), and Sofia Marek (`396068cd-a3ec-8111-9c86-d70b6f083058`). Confirm with:

       ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 --filter '{"property":"Status","select":{"equals":"New"}}' --json

2. Maya Chen has Meeting Date 2026-07-08 — tomorrow — so the agent processes her first (soonest meeting wins the queue); Tom and Sofia have no Meeting Date and follow after.
3. For each lead the agent reads the row (`ntn pages get 396068cd-a3ec-8101-92db-ff520287ab27` for Maya), researches Lumenflow / Brightside Robotics / Atlas Ledger on the web, creates the brief child page, and flips Status to Brief Ready.
4. End state: three brief pages, three rows at Brief Ready, and a repeat run finds zero Status = New rows and correctly ends as a no-op. The same design handles the brief's full 50 leads unchanged — the query is capped at `--limit 100`.

## File map

| Path | What it is | Where it goes in the UI |
|---|---|---|
| `README.md` | This runbook | Not pasted anywhere |
| `instructions.md` | Paste-ready system prompt | Agent Instructions field |
| `triggers.md` | Two Notion triggers + filters | Agent trigger configuration |
| `schedules.md` | Daily 7:00 AM America/New_York sweep | Agent schedule configuration |
| `settings.md` | Content grants, web access, Slack/worker switches | Agent access settings |
| `tools/ntn-cli.md` | Verified `ntn` commands the agent runs | Reference while pasting Instructions (built-in capability; nothing to install) |
| `connectors/gmail.md` | Optional Gmail enhancement | Agent connector settings (optional) |
| `skills/research-lead-brief.md` | The brief-writing skill page | A standard Notion page attached as a skill |

No worker tools exist for this scenario, so there is no `worker/` folder.

## Before you start

There are no `[REPLACE-BEFORE-USE: ...]` placeholders in this package. Every object ID is a real ID from the demo workspace. Tokens like `<LEAD_PAGE_ID>` and `<Lead Name>` inside embedded commands are runtime values the agent fills from its own query results — the SDR never edits them.

## Design notes

- No substitutions were needed: every recommended feature (both Notion triggers, the property-value filter, the daily schedule, the Gmail connector, web access ON) exists verbatim in the platform's capability list.
- The scenario guidance allowed the brief to live under the lead's row or under the Command Center page. This package puts briefs under the lead's row: the brief is visible exactly where the SDR opens the lead, and the agent then needs access to only one database (least privilege — no Command Center grant).
- The seed is a representative slice (6 leads standing in for 50); the design scales without change because the core query uses `--limit 100` and per-lead work is independent.
