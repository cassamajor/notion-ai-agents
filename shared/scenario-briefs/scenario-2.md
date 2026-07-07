# Scenario 2 package — The Follow Up

- **Folder:** `scenario-2-follow-up`
- **Agent name:** Follow-up Drafter

## Challenge brief (verbatim)

> You just got off a discovery call with a Vice President of Engineering, Product, and Design at
> a 500 person tech company. They were interested but not ready to buy. You need to send a
> thoughtful follow up that references what they told you, connects it to something specific
> Notion can do, and gives them a reason to take the next step. Build an agent that helps you
> write that message without starting from scratch every time.

## Design guidance

- **Backing data:** the Call Notes database in the demo workspace. The canonical seeded row is a
  discovery note for a VP of Engineering, Product & Design at a ~500-person tech company, with a
  rich page body (stated pains, verbatim-style quotes, tools mentioned, agreed next step) — the
  raw material the agent transforms.
- **Triggers:** Notion — "a property is updated in a database" on Call Notes filtered to
  `Follow-up Status = Needs Draft`; plus "a comment is added to a page" as a manual nudge path
  (SDR comments "draft the follow-up" on a note).
- **Schedule:** none — this agent is trigger-only; give a one-sentence rationale (follow-ups are
  event-driven, a timer adds nothing).
- **Tools (ntn-based):** read the call note as markdown (`ntn pages get`); create a
  "Follow-up Draft — {Company}" page; update the note's `Follow-up Status` to `Drafted`.
- **Connectors (optional):** Gmail — place the finished text as a draft in the SDR's mailbox
  (never send); Slack — notify the SDR that a draft is ready.
- **Skills:** `draft-followup-email` — 150–220 words; at least one verbatim reference to what the
  prospect said; at most two Notion capabilities, each mapped to a stated pain; exactly one CTA
  with a proposed date; never invent quotes or commitments.
- **Boundaries:** drafts only — the agent never sends anything; no invented facts, quotes, or
  pricing; if the note lacks substance, ask the SDR for the missing detail instead of guessing.
- **Done:** a "Follow-up Draft — {Company}" page exists for the triggering note and its
  `Follow-up Status` is `Drafted`.
