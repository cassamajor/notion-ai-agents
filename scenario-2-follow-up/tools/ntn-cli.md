# Tool — ntn CLI

The authenticated Notion CLI available to every Custom Notion AI Agent at runtime. It carries the entire core loop of Follow-up Drafter: reading call notes, creating draft pages, and flipping statuses. Authentication comes from saved `ntn login` credentials; no token setup is needed.

## Commands the agent uses

### 1. Find notes that need a draft (fallback when no triggering page is known)

    ntn datasources query a80c8d8f-e40a-403c-94f4-6e1bd276f4bf --filter '{"property":"Follow-up Status","select":{"equals":"Needs Draft"}}' --json

- Purpose: list every Call Notes row whose Follow-up Status is "Needs Draft".
- Input: the Call Notes data source ID (a80c8d8f-e40a-403c-94f4-6e1bd276f4bf) — note this is the data source ID, not the database ID.
- Expected output: JSON with a `results` array of page objects; each has an `id` and a `properties` map (Name, Company, Attendee, Attendee Role, Call Date, Follow-up Status). In the seeded demo this returns exactly one row: the Lumenflow note.
- Failure handling: retry once; on a second failure, stop and report the error verbatim.

### 2. Read a call note as markdown

    ntn pages get 396068cd-a3ec-81a8-9334-e36c7229a652

- Purpose: fetch the full note — properties arrive as YAML frontmatter, the note body as markdown below it.
- Input: the triggering Call Notes row's page ID (shown: the canonical Lumenflow note).
- Expected output: frontmatter with Attendee, Attendee Role, Call Date, Company, Follow-up Status, Name, then body sections such as Context, What they told us, Current stack, Timeline and buying signals, Agreed next step.
- Failure handling: retry once; on a second failure, stop without writing anything and report the error.

### 3. Create the draft page

    ntn pages create --content '# Follow-up Draft — Lumenflow

    ...page body...' --parent page:396068cd-a3ec-81b4-9b59-ecdd3e36eaa5 --json

- Purpose: create the "Follow-up Draft — {Company}" page as a child of the Command Center page (396068cd-a3ec-81b4-9b59-ecdd3e36eaa5).
- Input: full page markdown in `--content` (H1 becomes the title); always pass `--parent page:396068cd-a3ec-81b4-9b59-ecdd3e36eaa5` — omitting `--parent` would create a workspace-level private page, which cannot later be trashed via the API.
- Expected output: JSON for the created page, including its `id` and `url`.
- Failure handling: retry once; on a second failure, do not flip the note's status — report the error instead.

### 4. Flip the note's Follow-up Status to Drafted

    ntn api v1/pages/<PAGE_ID> -X PATCH -d '{"properties":{"Follow-up Status":{"select":{"name":"Drafted"}}}}'

- Purpose: mark the source Call Notes row as handled so the property-update trigger never re-fires on it.
- Input: `<PAGE_ID>` is the triggering Call Notes row's ID (for the demo row: 396068cd-a3ec-81a8-9334-e36c7229a652). Only run this after the draft page exists.
- Expected output: the updated page JSON with `Follow-up Status` set to "Drafted".
- Failure handling: retry once; if it still fails after the draft page was created, report exactly that so the SDR can flip the status by hand.

## Syntax rules to respect

- Query by data source ID, never database ID (API version 2026-03-11). Map one to the other with `ntn datasources resolve <DATABASE_ID> --json`.
- Inside JSON strings passed with `-d` or `--filter`, newlines must be `\n`-escaped.
- Workspace-level pages cannot be trashed via the API — which is why every draft page must be parented under the Command Center page.
- Any `ntn api` call beyond the shapes above must be shape-checked first with `ntn api <path> --spec` or `ntn api <path> --docs`.
