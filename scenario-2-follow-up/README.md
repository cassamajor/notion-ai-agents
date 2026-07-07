# Follow-up Drafter — Scenario 2 (The Follow Up)

## What this agent does

Follow-up Drafter watches your Call Notes database. The moment you mark a discovery-call note "Needs Draft" (or comment "draft the follow-up" on it), the agent reads the full note — the pains the prospect stated, their exact quotes, their stack, and the agreed next step — and writes a 150-220-word follow-up email draft that quotes the prospect verbatim, maps at most two Notion capabilities to their stated pains, and closes with one dated call to action.

The draft lands as a "Follow-up Draft — {Company}" page under the Command Center page, and the note's Follow-up Status flips to "Drafted" so nothing gets picked up twice. The agent never sends anything and never invents a fact, quote, or price; if a note is too thin to draft from, it asks you for the missing detail instead of guessing.

## Challenge problem statement (verbatim)

> You just got off a discovery call with a Vice President of Engineering, Product, and Design at
> a 500 person tech company. They were interested but not ready to buy. You need to send a
> thoughtful follow up that references what they told you, connects it to something specific
> Notion can do, and gives them a reason to take the next step. Build an agent that helps you
> write that message without starting from scratch every time.

## Architecture at a glance

Data in: one row of the **Call Notes database** (31c7c94e-cad6-4512-a033-e5c47c3e9969, data source a80c8d8f-e40a-403c-94f4-6e1bd276f4bf), read as markdown via the built-in ntn CLI.
Reasoning: the Draft Followup Email skill turns stated pains + verbatim quotes + the agreed next step into an email body under a strict quality bar.
Outputs: a new "Follow-up Draft — {Company}" child page of the **Command Center page** (396068cd-a3ec-81b4-9b59-ecdd3e36eaa5), plus a status flip on the source note. Optional, non-load-bearing extras: a Gmail mailbox draft and a Slack notification.

## Notion UI configuration checklist (under ten minutes)

1. Create a new Custom Notion AI Agent named **Follow-up Drafter**.
2. **Instructions field:** paste the entire contents of `instructions.md`.
3. **Skills:** create one Notion page titled "Draft Followup Email" containing the entire contents of `skills/draft-followup-email.md` (its six sections: Goal, Inputs, Instructions, Output format, Quality bar, Constraints), and add it to the agent's skills.
4. **Triggers:** add the two Notion triggers exactly as specified in `triggers.md` — "A property is updated in a database" (database: Call Notes; property value: Follow-up Status equals "Needs Draft") and "A comment is added to a page" (database: Call Notes; keyword: "draft the follow-up").
5. **Schedule:** leave unconfigured, per `schedules.md`.
6. **Access settings:** per `settings.md` — grant the Call Notes database and the Command Center page only; set Web access OFF.
7. Optional: add the Gmail and/or Slack connectors per `connectors/gmail.md` and `connectors/slack.md`. Skip freely; nothing in the core loop needs them.
8. **Smoke test:** in the Call Notes database, the row "Discovery — Lumenflow (Maya Chen)" (396068cd-a3ec-81a8-9334-e36c7229a652) is seeded with Follow-up Status = "Needs Draft". Re-select "Needs Draft" on that property (or comment "draft the follow-up" on the page) to fire a trigger. A successful first run produces: a new page "Follow-up Draft — Lumenflow" under the Command Center page containing a Subject line and a 150-220-word email that quotes Maya verbatim (for example "I don't want another tool — I want fewer tools"), references the security one-pager, and proposes a solutions-engineer intro in the week of July 13 — and the Lumenflow note's Follow-up Status now reads "Drafted".

## Demo walkthrough

1. Open the seeded note 396068cd-a3ec-81a8-9334-e36c7229a652 — a discovery call with Maya Chen, VP Engineering, Product & Design at Lumenflow (~480-person dev-tools company). Note its pains (docs fragmented across five tools, meeting-note chaos), quotes, and agreed next step (security one-pager + SE intro week of July 13).
2. Fire the agent via either trigger (step 8 above).
3. Watch the run: the agent reads the note (`ntn pages get 396068cd-a3ec-81a8-9334-e36c7229a652`), applies the Draft Followup Email skill, creates the draft page under 396068cd-a3ec-81b4-9b59-ecdd3e36eaa5, and flips Follow-up Status to "Drafted".
4. Verify no re-trigger: the property trigger filters on "Needs Draft", and the note now says "Drafted" — the loop is closed. The seeded row "Discovery — Harborline Logistics (Derek Okafor)" (396068cd-a3ec-81c6-93d2-d6884bd54225) is already "Drafted" and shows the resting state.

## File map

| Path | What it is | Where it goes in the UI |
|---|---|---|
| README.md | This runbook | Nowhere — for the SDR only |
| instructions.md | Paste-ready system prompt | Agent Instructions field |
| triggers.md | Two Notion triggers + filters | Agent trigger configuration |
| schedules.md | Explicit "no schedule" + rationale | Agent schedule configuration (left empty) |
| settings.md | Content grants, web access OFF, scopes | Agent access settings |
| tools/ntn-cli.md | Verified ntn CLI commands for the core loop | Reference for the embedded commands (built-in; nothing to install) |
| skills/draft-followup-email.md | The Draft Followup Email skill page | New Notion page, added to agent skills |
| connectors/gmail.md | Optional Gmail draft-in-mailbox enhancement | Connectors section (optional) |
| connectors/slack.md | Optional Slack draft-ready notification | Connectors section (optional) |

## Before you start

One placeholder exists, by design:

- `[REPLACE-BEFORE-USE: SDR name and signature]` — the sign-off line in every email draft (defined in skills/draft-followup-email.md). The agent writes it into each draft page verbatim; replace it with your own signature when you review a draft, or edit the skill page once to hard-code your name.

No object IDs need replacing; every ID in this package is a real seeded workspace ID.

## Design notes

No substitutions were needed: every trigger type, filter kind, connector, and access setting used in this package appears in the platform's documented capability list, and both scenario-recommended connectors (Gmail, Slack) exist as official connectors. The scenario's recommended trigger pair, trigger-only design, tools, and skill were adopted as specified. Draft pages are parented under the Command Center page rather than created at workspace level because workspace-level pages cannot be trashed via the API.
