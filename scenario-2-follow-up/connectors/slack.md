# Optional connector — Slack

- **Connector:** Slack (official Notion AI connector, Chat category). The dedicated integration lets the agent read selected public/private channels and post messages, replies, and updates only to selected channels.

## What it adds

With Slack connected, Follow-up Drafter notifies the SDR the moment a draft is ready, instead of the SDR checking the Command Center page or the agent's run replies.

## Behavior change when enabled

After the agent creates the "Follow-up Draft — {Company}" page and flips the note's Follow-up Status to "Drafted", it additionally posts one line to the selected channel, for example:

    Follow-up Draft — Lumenflow is ready for review.

The agent posts only this notification; it never posts email content, prospect quotes, or anything outbound-facing to Slack.

## Setup

1. In the agent's configuration, open the connectors section and add the Slack connector.
2. Under the Slack write scope, select exactly one channel the SDR watches (for example the team's follow-ups channel) as the only channel the agent may post to.
3. Grant no read channels — this agent only writes notifications; it never needs to read Slack.

## Works without it:

The core loop is unaffected. The agent's end-of-run reply already states the draft page title and confirmed status flip, which serves as the notification.
