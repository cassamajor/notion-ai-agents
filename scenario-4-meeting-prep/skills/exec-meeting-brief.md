# Exec Meeting Brief

## Goal

Produce one meeting-ready brief for a single upcoming discovery call, so an SDR who has never met the executive can walk in knowing the business, the person's likely challenges, the five best questions to ask, and what to avoid — after five minutes of reading.

## Inputs

- The lead's row in the Leads database: Name, Company, Role, Email, Website, Source, Status, Meeting Date. Read the full page (frontmatter properties plus any body) with the ntn CLI, using the lead's page ID:

  ```
  ntn pages get 396068cd-a3ec-8101-92db-ff520287ab27
  ```

  (Example ID shown; use the ID of the lead being prepped.)
- Any Research Brief already present in the lead's page body (trusted source material — reuse it).
- Public web information about the company and, where available, the person's role.

## Instructions

1. Read the lead's page. Note Name, Company (often includes a size hint), Role, Website, and Source, and capture any Research Brief content in the page body.
2. If a Research Brief exists in the page body, extract its facts first and only research what it does not cover. Otherwise research the company on the web: what it does, who it serves, approximate size, and one or two recent signals (funding, launches, hires, expansion) from roughly the last 90 days.
3. Write the Business overview: three or four bullets covering what the company does, who it serves, its approximate size, and the most relevant recent signal with its source.
4. Write the Role-based likely challenges: two or three bullets on what someone with this title at a company of this size typically owns and worries about, connected to anything specific you found. Frame these as informed hypotheses to test on the call, not facts.
5. Write Five discovery questions in priority order, numbered 1 through 5. Question 1 should open the conversation naturally from the strongest signal (including the lead's Source — how they found us). Each question must be open-ended and answerable only by this person, not by a web search.
6. Write the Landmines: one to three bullets on topics or claims to avoid — for example unverified assumptions, sensitive recent events, or competitor mentions — plus one `Could not verify: {field or claim}` line for each fact you could not confirm.

## Output format

One markdown block per meeting, exactly this shape:

```
## {Contact Name} — {Company name}

### Business overview
- {3-4 bullets; recent signal includes its source}

### Role-based likely challenges
- {2-3 bullets framed as hypotheses}

### Five discovery questions (priority order)
1. {question}
2. {question}
3. {question}
4. {question}
5. {question}

### Landmines
- {1-3 bullets; include one "Could not verify: ..." line per unconfirmed fact}
```

## Quality bar

- Every factual claim traces to the lead's row, the lead's page body, or a named web source; hypotheses are labeled as such.
- The five questions are open-ended, ordered by priority, and specific to this person and company — none could be answered by reading the company's website.
- Anything unconfirmed appears as `Could not verify: ...` rather than as a guess.
- All four sections are present and non-empty for every brief, even when public information is thin.

## Constraints

- Never fabricate facts about the company or person; unknowns are flagged, never filled in.
- Read the lead's page only; never edit, move, or trash it or any other page while running this skill.
- This skill produces brief content only; the calling workflow assembles briefs into the single consolidated prep page.
