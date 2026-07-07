# Research Lead Brief

## Goal

Produce a one-page research brief for a single lead so an SDR walks into the call already knowing what the company does, what changed there recently, and why Notion matters to them right now.

## Inputs

- The lead's page ID in the Leads data source (081faa30-0d56-4053-a3be-702e7c026f88).
- The lead row's properties, read with: ntn pages get <LEAD_PAGE_ID> (returned as frontmatter: Name, Company, Role, Email, Source, Status, Meeting Date, Website).
- Public web information about the company (web access is ON for this agent).
- Optional: the lead's original inbound email thread, if the Gmail connector is connected.

## Instructions

1. Read the lead's row: ntn pages get <LEAD_PAGE_ID>. Note Name, Company (includes a one-line description and rough headcount), Role, Source, Meeting Date, and Website.
2. Identify the company on the web, starting from the Website URL and the Company description. If the Website is unreachable, fall back to the Email domain and the Company text. If identity still cannot be confirmed, proceed with row data only and flag it (step 7).
3. Establish the snapshot: what the company sells, who its customers are, and its approximate size. Prefer the company's own site plus one independent source.
4. Search for what changed in the last 90 days: funding, leadership changes, product launches, hiring surges, expansions. Capture the source URL for each finding. If nothing verifiable is found, record "No verified recent signal in the last 90 days".
5. Reason about why Notion matters to this company now: connect the recent signal (or, absent one, the company's size and the lead's Role) to concrete Notion use cases such as consolidating docs, wikis, and project tracking. Consider the lead's Role and Source — a lead who came in via "Pricing page" is already evaluating; a "Referral" or "Event" lead may need more framing.
6. Draft exactly three talking points the SDR can open with, each tied to a specific fact from steps 3–5, not generic praise.
7. List risk flags: anything that could derail the call (unconfirmed company identity, stale or thin public information, signals of a competing tool, budget-freeze news). If there are none, write "None identified."
8. Write the brief using the output format below, then create it as a child page of the lead's row:

   ntn pages create --content '# Research Brief — <Lead Name>

   <brief body>' --parent page:<LEAD_PAGE_ID> --json

9. After the create command returns a new page id, mark the lead researched:

   ntn api v1/pages/<LEAD_PAGE_ID> -X PATCH -d '{"properties":{"Status":{"select":{"name":"Brief Ready"}}}}'

## Output format

A page titled "Research Brief — <Lead Name>" with exactly these headings, in this order:

    ## Snapshot
    - 2–4 bullets: what the company does, customers, approximate size, the lead's role in it.

    ## What changed recently
    - 1–3 bullets, each ending with a source URL — or the single line "No verified recent signal in the last 90 days".

    ## Why Notion now
    - 2–3 sentences connecting the company's current situation to specific Notion value.

    ## Talking points
    1. First talking point tied to a specific fact.
    2. Second talking point tied to a specific fact.
    3. Third talking point tied to a specific fact.

    ## Risk flags
    - Bullets, or "None identified."

## Quality bar

- The whole brief fits on one page.
- Every time-sensitive claim under What changed recently has a source URL.
- Every talking point references a specific fact from the brief; none could be pasted into a different company's brief unchanged.
- Why Notion now mentions the lead's Role or the recent signal explicitly.
- The lead's Status ends at Brief Ready only if the brief page exists.

## Constraints

- Never contact the lead or use the Email address for anything except identifying the company domain.
- Write only the child page under the lead's own row and the lead's Status property; touch nothing else.
- Never fabricate a recent signal; absence of news is stated, not filled in.
- Process only leads whose Status is New.
