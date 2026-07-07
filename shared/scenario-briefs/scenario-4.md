# Scenario 4 package — The Meeting Prep

- **Folder:** `scenario-4-meeting-prep`
- **Agent name:** Meeting Prep Agent

## Challenge brief (verbatim)

> You have three discovery calls tomorrow with executives you've never met. You need to walk in
> knowing their business, their likely challenges, and the right questions to ask. Build an agent
> that preps you for every call without spending hours on research.

## Design guidance

- **Backing data:** the Leads database in the demo workspace — 3 seeded leads have
  `Meeting Date` = tomorrow, standing in for the brief's three discovery calls.
- **Schedule (primary path):** daily at 17:00 America/New_York — prep tomorrow's meetings the
  evening before.
- **Triggers:** Calendar — "event created" as the optional real-calendar path (requires the
  calendar connector; document it as an enhancement, not the happy path). Notion — "a property is
  updated in a database" filtered to `Meeting Date` on Leads, so newly scheduled meetings get
  prepped immediately.
- **Tools (ntn-based):** query the Leads data source filtered to `Meeting Date` = tomorrow;
  create one consolidated "Meeting Prep — {date}" page covering all of tomorrow's meetings; if a
  Research Brief already exists for a lead (scenario 1's output), reuse it rather than
  re-researching.
- **Connectors (optional):** Google Calendar / Notion Calendar — real meeting feed instead of the
  `Meeting Date` property.
- **Skills:** `exec-meeting-brief` — per meeting: Business overview / Role-based likely
  challenges (what a VP of X at a company this size worries about) / 5 discovery questions in
  priority order / Landmines (topics or claims to avoid).
- **Boundaries:** web access ON; flags unknowns explicitly ("could not verify") rather than
  guessing; one consolidated page per day, not one per meeting.
- **Done:** by 17:30, one "Meeting Prep — {date}" page exists covering every meeting scheduled
  for tomorrow.
