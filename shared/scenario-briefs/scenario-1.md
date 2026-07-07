# Scenario 1 package — The Warm Intro

- **Folder:** `scenario-1-warm-intro`
- **Agent name:** Lead Research Agent

## Challenge brief (verbatim)

> You have a list of 50 customer leads. Before you schedule a meeting you want to know what they
> do, what's changed at the company recently, and why Notion might matter to them right now.
> Build an agent that does that research for you and surfaces what you need before every call.

## Design guidance

- **Backing data:** the Leads database in the demo workspace (a representative slice — 6 seeded
  leads standing in for the brief's 50; the design must scale to 50 without changes).
- **Triggers:** Notion — "a page is added to a database" on Leads; plus "a property is updated in
  a database" filtered to `Status = New` (covers imported rows whose status is set after import).
- **Schedule:** optional daily sweep at 07:00 America/New_York to catch any lead still
  unresearched (belt-and-suspenders next to the triggers).
- **Tools (ntn-based):** query the Leads data source for rows needing research; create a
  "Research Brief — {Lead}" child page under the lead's row (or as a child of the Command
  Center); update the lead's `Status` to `Brief Ready`.
- **Connectors (optional):** Gmail — pull the original inbound email thread for extra context.
- **Skills:** `research-lead-brief` — brief structure: Snapshot (what the company does) / What
  changed recently / Why Notion now / 3 talking points / Risk flags.
- **Boundaries:** web access ON (research requires it); never contacts or emails leads; brief is
  at most one page; cites sources for time-sensitive claims.
- **Done:** every lead with `Status = New` has a "Research Brief — {Lead}" page and
  `Status = Brief Ready`.
