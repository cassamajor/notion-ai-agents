# Tool: Create Pipeline Digest Page (ntn CLI)

Built-in capability — the authenticated `ntn` CLI, available to every Custom Notion AI Agent at
runtime. No worker or connector required.

## When to call it

Once per daily run, after `getNextActions` and `getPipelineSnapshot` have returned, to publish the
day's digest. The Daily Pipeline Digest skill produces the page body; this tool writes it to Notion.

## Command

```
ntn pages create --content '# Pipeline Digest — 2026-07-07

## Do today
...

## Watch
...

## Healthy
...

## Pipeline snapshot
...' --parent page:396068cd-a3ec-81b4-9b59-ecdd3e36eaa5 --json
```

- `--content` — the full markdown body from the Daily Pipeline Digest skill. Escape newlines as
  `\n` if you pass the content on a single line.
- `--parent page:396068cd-a3ec-81b4-9b59-ecdd3e36eaa5` — the Command Center page. Digests are
  created here and nowhere else.
- `--json` — return the created page object so you can capture its `id` and `url` for the run log.

## Title convention

`Pipeline Digest — ` followed by today's date in `YYYY-MM-DD` form, computed in America/New_York
(for example `Pipeline Digest — 2026-07-07`). The date is the first-line `#` heading of the content.

## Fallback data source (worker unavailable)

If both worker retries fail, build a snapshot-only digest from a direct read of the Prospects data
source, then still create the page with this tool:

```
ntn datasources query 20592383-f833-4ce6-8f3a-b1e764bc97d0 --limit 100 --json
```

Fill only the Pipeline snapshot section from those rows; write "Worker unavailable — no ranked
recommendations this run" in Do today and Watch; add no comments.

## Failure handling

If the create command fails, retry once. If it fails again, report the failure in the conversation
and stop — never retry more than once, and never write the digest anywhere other than under the
Command Center page.
