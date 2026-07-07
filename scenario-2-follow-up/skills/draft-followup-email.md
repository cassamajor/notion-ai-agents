# Draft Followup Email

## Goal

Turn one discovery-call note into a follow-up email body a prospect would actually want to read: grounded in what they said on the call, tied to specific Notion capabilities, and ending with one clear next step.

## Inputs

- The full markdown of one Call Notes row, obtained with the ntn CLI (example is the canonical Lumenflow note; substitute the triggering page's ID):

  ntn pages get 396068cd-a3ec-81a8-9334-e36c7229a652

- From the frontmatter: Name, Company, Attendee, Attendee Role, Call Date, Follow-up Status.
- From the body: context, what the prospect told us (including direct quotes), current stack, timeline and buying signals, and the agreed next step.

## Instructions

1. List every stated pain from the "What they told us" section and every direct quote exactly as written in the note.
2. Pick the one or two pains where Notion's capabilities most directly answer what the prospect described. Map each chosen pain to exactly one Notion capability (for example: fragmented docs across tools maps to consolidating docs, notes, and projects in one connected workspace; lost meeting decisions map to shared, searchable meeting notes templates). Use at most two capabilities total.
3. Choose one verbatim quote from the note to reference in the email, quoted exactly.
4. Take the CTA from the note's agreed next step, including any date or week it names. Propose a specific day for it (all dates in America/New_York). If the agreed next step names a week, propose a weekday within that week.
5. Write the email body:
   - Greeting using the Attendee's first name.
   - Opening sentence that recalls the call naturally (reference the Call Date or topic, no generic flattery).
   - One or two short paragraphs: each connects a stated pain (with the chosen verbatim quote appearing in one of them) to its mapped Notion capability, in plain language.
   - If the note requested materials (for example a security one-pager or SOC 2 report), acknowledge that request in one sentence as part of the follow-through.
   - Closing paragraph with exactly one call to action and its proposed date.
   - Sign-off placeholder line: [REPLACE-BEFORE-USE: SDR name and signature].
6. Count the words of the email body (greeting through CTA, excluding the sign-off placeholder). If outside 150-220 words, revise until it fits.

## Output format

Plain text email body, in this exact shape:

Hi {Attendee first name},

{Opening sentence recalling the call.}

{Paragraph connecting stated pain 1 — containing the verbatim quote in double quotation marks — to Notion capability 1.}

{Optional paragraph connecting stated pain 2 to Notion capability 2.}

{Closing paragraph with exactly one CTA and a proposed date.}

Best,
[REPLACE-BEFORE-USE: SDR name and signature]

## Quality bar

- 150-220 words from greeting through CTA.
- Contains at least one verbatim quote that appears character-for-character in the source note.
- References at most two Notion capabilities, and every capability mentioned is explicitly tied to a pain stated in the note.
- Exactly one call to action, and it includes a proposed date consistent with the note's agreed next step.
- Every factual claim about the prospect, their company, or their stack traces to the note.
- Reads like a human wrote it: no bullet lists, no jargon, no "just checking in".

## Constraints

- Never invent quotes, facts, commitments, pricing, or product claims. If the note lacks a usable quote, a stated pain, or an agreed next step, do not draft — stop and ask the SDR for the missing detail.
- Never promise anything on the SDR's behalf beyond the note's agreed next step.
- Produce the email body only; page creation and status updates are handled by the agent's core workflow, and nothing is ever sent.
