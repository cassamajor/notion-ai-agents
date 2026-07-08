# Schedule — Pipeline Operator

## Daily digest schedule

- **Frequency:** every day.
- **Time:** 8:00 AM.
- **Timezone:** America/New_York.
- **What a scheduled run does:** executes the "Daily run" section of the Instructions — calls `getNextActions` and `getPipelineSnapshot`, follows the Daily Pipeline Digest skill to create the `Pipeline Digest — ` page for today under the Command Center page (`396068cd-a3ec-81b4-9b59-ecdd3e36eaa5`), and comments on every OVERDUE prospect row.
- **Why this cadence:** the SDR starts outreach in the morning; an 8:00 AM run means the ranked queue is waiting before the workday starts, satisfying the target of a complete digest by 8:15 AM with time to spare, and once a day is enough because staleness and due dates only shift meaningfully day over day (intraday stage changes are covered by the Stage-update trigger instead).
