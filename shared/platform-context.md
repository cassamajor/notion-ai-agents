# Platform Context — Custom Notion AI Agents

Digest of everything a Custom Notion AI Agent can be configured with. Treat this as a CLOSED
list: if a capability is not listed here, do not reference it in any artifact. (Condensed from
challenge research notes on Notion's agent documentation, July 2026.)

## Instructions (the agent's system prompt)

Free text configured in the agent's Instructions field. Best practices:

- Define "done" upfront: state exactly what a complete run looks like.
- Be clear about output format and destination (which page or database results go to).
- Set simple boundaries (what the agent must never do).
- Call out edge cases and what to do when inputs are missing or ambiguous.

## Skills

Repeatable task recipes stored as standard Notion pages the agent can follow. Each skill page
uses exactly these six sections, in order:

1. Goal
2. Inputs
3. Instructions
4. Output format
5. Quality bar
6. Constraints

## Notion AI Connectors (official list)

Essentially MCP servers. Official connectors:

| Chat            | Knowledge             | Projects | Email & calendars | Notion apps     |
| --------------- | --------------------- | -------- | ----------------- | --------------- |
| Slack           | Google Drive          | Jira     | Gmail             | Notion Calendar |
| Microsoft Teams | SharePoint & OneDrive | GitHub   | Microsoft Outlook |                 |
|                 |                       | Linear   | Google Calendar   |                 |

Custom MCP servers can also be added. External MCP clients that can connect to the Notion MCP
include Zapier, HubSpot, Figma, and Poke.com.

Slack specifics: a dedicated integration lets the agent read selected public/private channels,
post messages, replies, and updates only to selected channels, and react to threads.

## Triggers (when the agent runs)

Multiple trigger types can be combined on one agent. Filters can restrict runs to specific
pages/databases/views, property values, or keywords.

**Notion triggers** (some support filters like property values or database-view membership):

- A comment is added to a page
- A page is added to a database
- A property is updated in a database
- A page is removed from a database

**Slack triggers** (optional thread-reply inclusion; keyword/phrase filters to reduce noise):

- A message posted to a channel
- An emoji reaction added to a message
- The agent is mentioned in a message

**Calendar triggers:**

- Event created
- Event updated
- Event canceled

**Mail triggers:**

- New email received
- New email sent
- New email received or sent
- Label applied to email

## Schedules

Recurring, time-based: pick a frequency (every day, week, month, or year) and a specific time
including timezone. Workspace timezone for this build: **America/New_York**.

## Access settings

- **Notion content:** grant specific pages/databases for targeted workflows, or
  `Pages shared with everyone in Notion` for broad coverage; keep to `none` or a small set for
  narrow scope. Agents only use content explicitly granted to them.
- **Web access:** optional per agent; turn ON when the workflow depends on external information,
  OFF for strictly internal workflows.
- **Slack:** read from selected channels; write only to selected channels.

## Runtime capabilities (built-ins)

- Every Custom Notion AI Agent can run the authenticated Notion CLI `ntn` at runtime. Agent
  instructions and skills may therefore embed `ntn` commands — verified syntax only (see the
  workspace context for verified command forms and real object IDs).
- Custom tools beyond built-ins are provided by deployed Notion Workers (`worker.tool()`),
  surfaced to the agent by tool key.

## Design principle for these packages

The agent's core loop must work with built-ins alone: granted workspace content + web access
(when ON) + the `ntn` CLI + any deployed worker tools. Connectors are documented as optional
enhancements in their own files and must never be load-bearing for the happy path.
