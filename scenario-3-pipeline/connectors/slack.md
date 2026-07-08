# Connector: Slack (optional)

## Official connector

Slack — from the Chat column of Notion AI's official connector list.

## What it adds

After the daily digest page is created, the agent also posts the Do today section to a chosen Slack
channel, so the SDR sees the morning's priorities in Slack without opening Notion. The Notion digest
page remains the system of record; Slack is a notification surface only.

## How the agent's behavior changes when enabled

- At the end of the daily run (after commenting on OVERDUE rows), the agent posts the Do today lines
  and a link to the digest page to the selected channel.
- The agent posts only to the one channel selected for digests, and reads no channels — a
  write-only, single-channel scope.

## Setup steps

1. In the agent's connector settings, enable Slack.
2. Under Slack write access, select exactly one channel to receive the digest.
3. In settings.md, replace `[REPLACE-BEFORE-USE: name of the Slack channel that should receive the
   morning digest]` with that channel name.
4. Leave Slack read access empty — this agent never reads Slack.

## Works without it

The agent's core loop does not depend on Slack. When the connector is not connected, the agent
creates the digest page under the Command Center and comments on OVERDUE rows exactly as usual, and
simply skips the Slack post. Nothing else changes and the run still counts as done.
