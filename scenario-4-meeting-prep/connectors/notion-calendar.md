# Notion Calendar (optional connector)

- **Connector:** `Notion Calendar`, from the official Notion AI connector list (Notion apps).

## What it adds

The same enhancement as Google Calendar, for teams that live in Notion Calendar: a real feed of tomorrow's meetings with exact start times, so prep is driven by the actual calendar rather than only the date-only `Meeting Date` property on Leads.

## How the agent's behavior changes when enabled

- Tomorrow's Notion Calendar events become the meeting list; each prep section heading gains the meeting's start time in America/New_York.
- Events are matched to Leads rows by attendee name and email; unmatched events still get a brief from the invite details and web research, flagged `Could not verify: no Leads row for this attendee` under Landmines.
- The Calendar trigger `Event created` (see `triggers.md`, Trigger 2) becomes meaningful, so a newly booked call for tomorrow regenerates the prep page immediately.
- Connect either this connector or Google Calendar, not both, to avoid duplicate meeting feeds.

## Setup steps

1. In the agent's connector settings, add the `Notion Calendar` connector and authorize the SDR's calendar.
2. Enable Trigger 2 (`Event created`) from `triggers.md`.
3. Re-run the agent once and confirm meeting times now appear in the prep page headings.

## Works without it

Fully. The default core loop reads `Meeting Date` from the Leads data source (`081faa30-0d56-4053-a3be-702e7c026f88`) and delivers the complete consolidated prep page without meeting times.
