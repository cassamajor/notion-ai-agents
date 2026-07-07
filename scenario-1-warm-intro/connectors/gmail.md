# Gmail (optional connector)

- Connector: **Gmail**, from the official Notion AI connector list (Email & calendars).

## What enabling it adds

Many warm leads arrive with an inbound email thread — the note they sent from the pricing page, the intro a referrer forwarded. With Gmail connected, the agent can pull that original thread and read what the lead said in their own words: the problem they described, the timeline they hinted at, who else was copied.

## How the agent's behavior changes when enabled

Before composing a brief (step 5 of the core workflow), the agent searches the connected mailbox for threads involving the lead's Email address (for example maya.chen@lumenflow.example). If a thread is found, the agent uses it to sharpen the Talking points and Why Notion now sections of the Research Lead Brief output — quoting the lead's stated problem rather than inferring one. The brief's structure, destination, and the Status flip are unchanged.

## Setup steps

1. In the agent's connector settings, add the **Gmail** connector.
2. Authenticate with the SDR team's shared or individual Google account.
3. No change to Instructions, triggers, schedule, or content access is needed — the Instructions already tell the agent to use Gmail only when it is available.

## Works without it:

The agent builds every brief from the Leads row (Name, Company, Role, Source, Website) plus web research alone, silently skipping the email lookup. The core loop, the "done" definition, and all outputs are identical.
