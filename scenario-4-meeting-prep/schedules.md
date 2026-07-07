# Schedule — Meeting Prep Agent

## Schedule 1 (primary path)

- **Frequency:** Every day
- **Time:** 5:00 PM (17:00)
- **Timezone:** America/New_York

**What a scheduled run does:** executes the full core workflow in `instructions.md` — queries the Leads data source for every lead with Meeting Date equal to tomorrow, builds an Exec Meeting Brief per meeting, and creates the single `Meeting Prep — {date}` page under the Sales Agent Command Center. If no meetings are scheduled for tomorrow, the run ends as a no-op, which also counts as done.

**Why this cadence:** prepping at 17:00 the evening before gives the agent the finalized shape of tomorrow's calendar while leaving the whole evening and morning for the SDR to read the page — meeting the scenario's target that by 17:30 one prep page exists covering every meeting scheduled for tomorrow.
