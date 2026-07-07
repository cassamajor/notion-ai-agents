# Settings — Lead Research Agent

## Notion content access

Grant specific databases only (targeted workflow, least privilege):

- **Leads database** — `eca5cb32-6426-4a3a-9541-e152509bdf6b` (its data source is `081faa30-0d56-4053-a3be-702e7c026f88`). The agent reads lead rows, creates one child page per row, and edits only the Status property.

Deliberately not granted:

- The Prospects database, the Call Notes database, and the Command Center page — the agent has no reason to see them.
- `Pages shared with everyone in Notion` — broad coverage is unnecessary; agents only use content explicitly granted to them, so keeping the grant to one database caps the blast radius of any mistake.

## Web access

- **ON.** The workflow depends on external information: company snapshots and recent-change signals come from the public web, and the brief's time-sensitive claims must cite source URLs.

## Slack

- Not configured. No channels for reading or writing.

## Worker tools

- None. This agent uses no deployed worker tools; the core loop runs on built-ins (granted content, web access, and the ntn CLI).

## Connectors

- **Gmail** — optional; see `connectors/gmail.md`. The agent works fully without it.
