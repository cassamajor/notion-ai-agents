# Settings — Meeting Prep Agent

## Notion content access

Grant specific pages/databases (least privilege — the agent only uses content explicitly granted to it):

| Content | ID | Why the agent needs it |
| --- | --- | --- |
| Leads database | `eca5cb32-6426-4a3a-9541-e152509bdf6b` (data source `081faa30-0d56-4053-a3be-702e7c026f88`) | Read: find leads with Meeting Date = tomorrow and read each lead's page, including any existing Research Brief in its body. |
| Sales Agent Command Center page | `396068cd-a3ec-81b4-9b59-ecdd3e36eaa5` | Write: the only destination — the agent creates one `Meeting Prep — {date}` child page per run here. |

**Deliberately not granted:** the Prospects database, the Call Notes database, and `Pages shared with everyone in Notion`. The agent has no need to see pipeline or call-note content, and narrow grants keep a misfire from touching anything else.

## Web access

**ON.** The core Exec Meeting Brief skill depends on external information — company research, role context, and recent signals for executives the SDR has never met. Unverifiable findings are flagged `Could not verify: ...` per `instructions.md`.

## Slack

Not configured. No Slack channels are read from or written to; this agent's output is a Notion page.

## Worker tools

None. This scenario defines no custom worker tool; the core loop runs entirely on built-ins (granted content, web access, and the ntn CLI — see `tools/ntn-cli.md`).

## Connectors

None required. `Google Calendar` and `Notion Calendar` are optional enhancements documented in `connectors/`; leave them disconnected for the default configuration.
