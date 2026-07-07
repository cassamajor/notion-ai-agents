# Optional connector — Gmail

- **Connector:** Gmail (official Notion AI connector, Email & calendars category).

## What it adds

With Gmail connected, Follow-up Drafter can place the finished follow-up text directly into the SDR's Gmail mailbox as an email draft, addressed to no one until the SDR fills in the recipient. The SDR reviews, personalizes the sign-off, adds the recipient, and sends from their own account. The agent never sends — drafting is the hard boundary regardless of this connector.

## Behavior change when enabled

After the agent creates the "Follow-up Draft — {Company}" page and flips the note's Follow-up Status to "Drafted", it additionally copies the email subject and body into a new Gmail draft in the SDR's mailbox. The Notion draft page remains the system of record; the Gmail draft is a convenience copy.

## Setup

1. In the agent's configuration, open the connectors section and add the Gmail connector.
2. Authenticate with the SDR's Google account when prompted.
3. No other settings: the agent only creates drafts, so no send permissions are exercised.

## Works without it:

The core loop is unaffected. The agent still creates the "Follow-up Draft — {Company}" page under the Command Center page and flips the note's status to "Drafted"; the SDR copies the email text from the draft page into their mail client by hand.
