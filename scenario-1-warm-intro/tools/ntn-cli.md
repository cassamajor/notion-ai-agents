# ntn CLI

Built-in capability: every Custom Notion AI Agent can run the authenticated Notion CLI `ntn` at runtime. Authentication comes from saved credentials; no token environment variable is needed. These are the commands this agent uses, all verified against the live workspace on 2026-07-07.

## Syntax rules the agent must respect

- Query by data source ID, not database ID. The Leads database `eca5cb32-6426-4a3a-9541-e152509bdf6b` maps to the Leads data source `081faa30-0d56-4053-a3be-702e7c026f88`. If a mapping is ever in doubt, resolve it (see below).
- Inside `-d '<json>'` payloads, newlines must be `\n`-escaped; JSON must be valid.
- `ntn pages get` returns page properties as markdown frontmatter.
- `ntn pages create` with `--parent page:<PAGE_ID>` creates a child page under that page.

## Commands

### Find leads that need research (core loop, step 1)

    ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 --filter '{"property":"Status","select":{"equals":"New"}}' --json

Returns every Leads row with Status = New as JSON; each result's `id` is the lead page ID used in all later commands.

### Full sweep of the Leads data source (scheduled-run sanity check; scales to 50 leads)

    ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 --limit 100 --json

Returns all rows (6 seeded today; designed for 50) so the agent can cross-check Meeting Date ordering and detect existing "Research Brief" children after partial failures.

### Map a database ID to its data source ID (diagnostic)

    ntn datasources resolve eca5cb32-6426-4a3a-9541-e152509bdf6b --json

Confirms the Leads database resolves to data source 081faa30-0d56-4053-a3be-702e7c026f88.

### Read one lead row (core loop, step 4)

    ntn pages get <LEAD_PAGE_ID>

`<LEAD_PAGE_ID>` is the `id` field from a query result at runtime. Verified example (Maya Chen): `ntn pages get 396068cd-a3ec-8101-92db-ff520287ab27` returns frontmatter with Name, Company, Role, Email, Source, Status, Meeting Date, Website.

### Create the research brief page (core loop, step 6)

    ntn pages create --content '# Research Brief — <Lead Name>

    <brief body>' --parent page:<LEAD_PAGE_ID> --json

Creates the brief as a child page of the lead's row. Expected output: JSON containing the new page's id. Do not proceed to the Status flip until that id is present.

### Mark the lead researched (core loop, step 7)

    ntn api v1/pages/<LEAD_PAGE_ID> -X PATCH -d '{"properties":{"Status":{"select":{"name":"Brief Ready"}}}}'

Sets the lead's Status select to Brief Ready. This is the only property the agent ever changes.

## Failure handling

- Any command that errors is retried exactly once.
- If it fails again: skip that lead, leave Status = New (so the next triggered or scheduled run picks it up), record the lead and failing command in the run summary, and continue with the rest of the queue.
- If page creation succeeded but the Status flip failed twice, the next run must detect the existing "Research Brief — <Lead Name>" child page and only retry the flip — never create a duplicate brief.
