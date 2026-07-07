# Google Calendar (optional connector)

- **Connector:** `Google Calendar`, from the official Notion AI connector list (Email & calendars).

## What it adds

A real meeting feed. Instead of relying solely on the `Meeting Date` property in the Leads database — a date with no time — the agent can read tomorrow's actual calendar events: exact start times, durations, and attendee lists.

## How the agent's behavior changes when enabled

- The agent uses tomorrow's Google Calendar events as the meeting list and includes each meeting's start time in its `Meeting Prep` page heading (for example `Maya Chen — Lumenflow (10:30 AM)`), with times shown in America/New_York.
- Calendar attendees are matched to Leads rows by name and email; any calendar meeting with no matching lead still gets a brief, built from the invite details and web research, with `Could not verify: no Leads row for this attendee` in its Landmines.
- The Calendar trigger `Event created` (see `triggers.md`, Trigger 2) becomes meaningful: a new invite for tomorrow immediately regenerates the prep page.

## Setup steps

1. In the agent's connector settings, add the `Google Calendar` connector and authorize the SDR's Google account.
2. Enable Trigger 2 (`Event created`) from `triggers.md`.
3. Re-run the agent once and confirm meeting times now appear in the prep page headings.

## Works without it

Fully. The core loop queries the Leads data source (`081faa30-0d56-4053-a3be-702e7c026f88`) by `Meeting Date` and produces the complete prep page without times; that is the default, connector-free configuration.
