# ntn CLI

The authenticated Notion CLI every Custom Notion AI Agent can run at runtime. It is a built-in — nothing to install or connect. Authentication comes from saved `ntn login` credentials; no `NOTION_API_TOKEN` is needed. These are the three commands this agent uses, verified against the live workspace.

## Commands

### 1. Find tomorrow's meetings

Query the Leads data source for rows whose Meeting Date equals tomorrow (America/New_York). Verified on 2026-07-07, returning 3 rows:

```
ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 \
  --filter '{"property":"Meeting Date","date":{"equals":"2026-07-08"}}' --json
```

- Input: the date string in the filter — always tomorrow's date, `YYYY-MM-DD`.
- Output: JSON with a `results` array; each element carries the lead's `id` and its `properties` (Name, Company, Role, Email, Website, Source, Status, Meeting Date).
- Failure handling: retry once; if it fails again, stop the run and report the error in the run summary.

### 2. Read a lead's page

Read a single lead as markdown — properties arrive as YAML frontmatter, any page body (such as an existing Research Brief) follows:

```
ntn pages get 396068cd-a3ec-8101-92db-ff520287ab27
```

- Input: a page ID taken from the `id` field of a step 1 result (the example above is the Maya Chen row).
- Output: markdown with frontmatter properties, then the page body if any.
- Failure handling: retry once; if it still fails, build that lead's brief from the step 1 query properties alone and add `Could not verify: page body` to its Landmines.

### 3. Create the consolidated prep page

Create the single output page as a child of the Sales Agent Command Center page:

```
ntn pages create --content '# Meeting Prep — 2026-07-08

Full markdown body here.' --parent page:396068cd-a3ec-81b4-9b59-ecdd3e36eaa5 --json
```

- Input: the full page markdown (title as the leading H1) and the fixed parent, `page:396068cd-a3ec-81b4-9b59-ecdd3e36eaa5`.
- Output: JSON describing the created page, including its ID and URL.
- Failure handling: retry once; if it still fails, output the full assembled prep content in the run summary so nothing is lost.

## Syntax rules to respect

- Query by data source ID (`081faa30-0d56-4053-a3be-702e7c026f88`), never by the database ID — a database can hold several data sources. `ntn datasources resolve <DATABASE_ID> --json` maps a database ID to its data source IDs if ever needed.
- Always pass `--parent page:<PAGE_ID>` when creating the prep page; omitting `--parent` creates a workspace-level private page, which is outside this agent's allowed destination.
- Newlines must be `\n`-escaped only inside JSON strings (for `ntn api ... -d` payloads); the `--content` flag takes raw markdown with real newlines.
- Workspace-level pages cannot be trashed via the API — irrelevant here because this agent never trashes anything.
