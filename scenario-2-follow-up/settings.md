# Settings — Follow-up Drafter

Least-privilege configuration: the agent gets exactly the content its workflow touches and nothing else.

## Notion content access

Grant these specific pages/databases (do not use "Pages shared with everyone in Notion"):

| Object | ID | Why the agent needs it |
|---|---|---|
| Call Notes database | 31c7c94e-cad6-4512-a033-e5c47c3e9969 | Read triggering notes (data source a80c8d8f-e40a-403c-94f4-6e1bd276f4bf); write only the Follow-up Status property. |
| Command Center page | 396068cd-a3ec-81b4-9b59-ecdd3e36eaa5 | Parent for every "Follow-up Draft — {Company}" page the agent creates. |

Deliberately not granted: the Leads database, the Prospects database, and everything else in the workspace. The agent drafts from call notes only; broader access adds risk without adding capability.

## Web access

**OFF.** This is a strictly internal workflow: every fact in a draft must come from the call note itself, and the agent's boundaries forbid outside research. Turning web access off enforces the no-invented-facts rule structurally.

## Slack scopes (only if the optional Slack connector is added)

- Write: exactly one selected channel for "draft ready" notifications (see connectors/slack.md).
- Read: no channels.

## Worker tool connections

None. This scenario defines no custom worker tools; the core loop runs entirely on the built-in ntn CLI.

## Other switches

- Timezone context for any dates the agent writes: America/New_York.
- Skills: the agent's skill list contains exactly one skill page, Draft Followup Email (created from skills/draft-followup-email.md).
