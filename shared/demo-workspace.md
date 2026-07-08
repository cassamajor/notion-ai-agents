# Demo Workspace Context

Live demo objects seeded on **2026-07-07** by `shared/seed.sh` into the "Failure" workspace
(`a33068cd-a3ec-8171-9a86-0003a2fc76bf`), CLI bot user `396068cd-a3ec-81d9-b7c8-002741ce6126`.
In demo data, "today" = 2026-07-07 and "tomorrow" (Meeting Date rows) = **2026-07-08**.
Timezone: **America/New_York**.

Scale note: the seed is a representative slice of the challenge brief's volumes — 6 leads stand
in for 50, 8 prospects for 30, and 3 meetings-tomorrow for the three discovery calls. Every
design must scale to the full volumes without change.

## Object registry

| Object | ID |
|---|---|
| Command Center page | `396068cd-a3ec-81b4-9b59-ecdd3e36eaa5` |
| Leads database | `eca5cb32-6426-4a3a-9541-e152509bdf6b` |
| **Leads data source** | `081faa30-0d56-4053-a3be-702e7c026f88` |
| Leads row: Maya Chen (Status=New, meeting 07-08) | `396068cd-a3ec-8101-92db-ff520287ab27` |
| Leads row: Derek Okafor (meeting 07-08) | `396068cd-a3ec-814e-b0cf-fbfa703be7d6` |
| Leads row: Priya Raghavan (meeting 07-08) | `396068cd-a3ec-813d-b663-fb15d594b08a` |
| Leads row: Tom Alvarez | `396068cd-a3ec-8142-acb5-c075c734a92c` |
| Leads row: Sofia Marek | `396068cd-a3ec-8111-9c86-d70b6f083058` |
| Leads row: Jonah Fields | `396068cd-a3ec-8100-9c0c-fb879402f0da` |
| Prospects database | `d2898fd4-8c8b-4ffe-8ae9-036bb1989096` |
| **Prospects data source** | `20592383-f833-4ce6-8f3a-b1e764bc97d0` |
| Prospects row: Lumenflow | `396068cd-a3ec-8105-b3af-e523828026de` |
| Prospects row: Harborline Logistics (stale, overdue) | `396068cd-a3ec-815f-9fd1-ca05197bf1d6` |
| Prospects row: Nimbus Health (trigger event) | `396068cd-a3ec-81ec-80a3-c621e3288818` |
| Prospects row: Brightside Robotics (stale, gone quiet) | `396068cd-a3ec-813a-8f40-d01b10ff2124` |
| Prospects row: Atlas Ledger (stale, overdue) | `396068cd-a3ec-81aa-b8f4-ff375742600b` |
| Prospects row: Quill & Query | `396068cd-a3ec-81d5-abea-fe1ad67b5901` |
| Prospects row: Copperfield Studios (trigger event) | `396068cd-a3ec-815d-82ed-f04c714e9e09` |
| Prospects row: Verdant Grid (Closed Won) | `396068cd-a3ec-81f1-9983-fd96832f9fba` |
| Call Notes database | `31c7c94e-cad6-4512-a033-e5c47c3e9969` |
| **Call Notes data source** | `a80c8d8f-e40a-403c-94f4-6e1bd276f4bf` |
| Call Notes row: Discovery — Lumenflow (Maya Chen) — **canonical S2 note, Needs Draft** | `396068cd-a3ec-81a8-9334-e36c7229a652` |
| Call Notes row: Discovery — Harborline Logistics (Derek Okafor, Drafted) | `396068cd-a3ec-81c6-93d2-d6884bd54225` |

Notable seeded distributions (drive worker/tool assertions):

- **Stale >7 days** (active stages): Harborline (Last Touch 06-24), Brightside (06-20),
  Atlas Ledger (06-27) — 3 rows.
- **Overdue Next Step Due**: Harborline (07-02), Atlas Ledger (07-04) — 2 rows.
- **Trigger events**: Nimbus Health ($40M Series B), Copperfield Studios (new VP Product) — 2 rows.
- **Meetings tomorrow (07-08)**: Maya Chen, Derek Okafor, Priya Raghavan — 3 rows.

## Verified `ntn` syntax (executed successfully against this workspace on 2026-07-07)

Authentication is via `ntn login` saved credentials; **no `NOTION_API_TOKEN` needed** for any
command below.

```bash
# identity / health
ntn whoami
ntn doctor

# query a data source (NOTE: data source ID, not database ID)
ntn datasources query <DATA_SOURCE_ID> --limit 100 --json
ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 \
  --filter '{"property":"Meeting Date","date":{"equals":"2026-07-08"}}' --json   # → 3 rows
ntn datasources query a80c8d8f-e40a-403c-94f4-6e1bd276f4bf \
  --filter '{"property":"Follow-up Status","select":{"equals":"Needs Draft"}}' --json  # → 1 row
ntn datasources resolve <DATABASE_ID> --json   # database ID → its data source IDs

# read a page as markdown (properties arrive as frontmatter)
ntn pages get <PAGE_ID>

# create a page with markdown content (no --parent = workspace-level private page)
ntn pages create --content '# Title...' --parent page:<PAGE_ID> --json
ntn pages create --content '# Title...' --parent data-source:<DATA_SOURCE_ID> --json

# create a row with properties AND markdown body in one call
ntn api v1/pages -d '{"parent":{"type":"data_source_id","data_source_id":"<DS_ID>"},
  "properties":{...},"markdown":"## Heading\n\nBody text"}'

# update page properties (verified: select flip)
ntn api v1/pages/<PAGE_ID> -X PATCH -d '{"properties":{"Status":{"select":{"name":"Brief Ready"}}}}'

# move a page to a new parent, then trash (trash needs --yes non-interactively)
ntn api v1/pages/<PAGE_ID>/move -d '{"parent":{"type":"page_id","page_id":"<NEW_PARENT>"}}'
ntn pages trash <PAGE_ID> --yes

# offline API reference for any endpoint (use before embedding any unverified call)
ntn api ls
ntn api <path> --spec
ntn api <path> --docs
```

## Platform constraints discovered during seeding

- **Workspace-level pages cannot be trashed via the API** ("Archiving workspace level pages via
  API not supported"). Move the page under a parented page first, then trash — or delete manually
  in the UI.
- `ntn pages trash` requires `--yes` when run non-interactively.
- `POST /v1/pages` accepts a `markdown` body param (content in the create call); newlines must be
  `\n`-escaped inside JSON strings.
- API version 2026-03-11: query by **data source ID** (a database can hold several data sources;
  use `ntn datasources resolve` to map).
- Any `ntn api` call not listed above must be shape-checked with `ntn api <path> --spec` before
  being embedded in an artifact. (Example: `POST /v1/comments` for commenting on a prospect row.)

## Worker (deployed by the orchestrator in Phase 5)

- Worker name: `pipeline-analyst`; worker ID `019f3fc2-d040-7219-a116-affcee03460f`; env
  `PROSPECTS_DATA_SOURCE_ID=20592383-f833-4ce6-8f3a-b1e764bc97d0`.
- Tools (agents may reference these keys): `getPipelineSnapshot`, `getStalledProspects`,
  `getNextActions`.
- Exec form (every schema field must be present, `null` for defaults — the `j` builder marks each
  field required-and-nullable):
  `ntn workers exec getStalledProspects -d '{"staleDays":7,"stage":null,"dataSourceId":null}'`.
- Data-plane auth: `ntn workers exec` outside a Custom Agent has no `NOTION_API_TOKEN`; the platform
  injects it automatically when the agent runs the tool. For manual CLI exec, set `NOTION_API_TOKEN`
  (internal integration token) on the worker env or in a local `.env` for `--local`.
