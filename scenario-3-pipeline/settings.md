# Access settings — Pipeline Operator

Configured for least privilege: the agent gets exactly the two Notion objects the workflow touches and nothing else.

## Notion content

Grant specific pages/databases (do not use `Pages shared with everyone in Notion`):

| Object | ID | Why the agent needs it |
| --- | --- | --- |
| Prospects database | `d2898fd4-8c8b-4ffe-8ae9-036bb1989096` (data source `20592383-f833-4ce6-8f3a-b1e764bc97d0`) | Read every prospect row; add comments on rows (OVERDUE nudges, stage-change recommendations). |
| Command Center page | `396068cd-a3ec-81b4-9b59-ecdd3e36eaa5` | Parent for the daily `Pipeline Digest — ` pages. |

Deliberately not granted: the Leads database, the Call Notes database, and everything else in the workspace. This agent manages the prospect pipeline only; if it cannot see other content it cannot leak it into digests or comments.

## Web access

**OFF.** Every input this agent needs lives in the Prospects database and the worker tool output; this is a strictly internal workflow, so web access stays off.

## Worker tool connection

Connect the deployed worker `pipeline-analyst` so the agent can call its three tool keys: `getPipelineSnapshot`, `getStalledProspects`, `getNextActions`. The worker's environment variable `PROSPECTS_DATA_SOURCE_ID` is set to `20592383-f833-4ce6-8f3a-b1e764bc97d0` at deploy time, so the agent never needs to pass a data source ID.

## Slack (only if the optional Slack connector is enabled)

- Read: no channels.
- Write: only the single channel chosen for the digest — `[REPLACE-BEFORE-USE: name of the Slack channel that should receive the morning digest]`.

If the Slack connector is not enabled, there is nothing to configure here and the agent works fully without it.
