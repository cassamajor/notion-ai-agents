# Validation Evidence

Every claim in this repository was checked against the live "Failure" workspace
(`a33068cd-a3ec-8171-9a86-0003a2fc76bf`) with the authenticated `ntn` CLI, and the worker was
exercised both offline (unit tests) and live (deployed, remote exec). This log records the commands
and their results. Demo "today" was 2026-07-07 at seed time; the live worker execs below ran on
2026-07-08, so aging figures are one day larger than the offline fixtures — the worker computes
"today" dynamically in America/New_York, which is the correct behavior.

## 1. Environment

```
$ ntn --version           → ntn 0.18.1
$ node --version          → v24.7.0   (worker requires >=22)
$ ntn doctor              → 7 passed (CLI, config, default + resolved workspace,
                            token source = saved credentials, Workers API, Public API)
$ ntn whoami              → bot 396068cd-a3ec-81d9-b7c8-002741ce6126 in workspace Failure
```

Auth is via `ntn login` saved credentials (keychain); no `NOTION_API_TOKEN` is needed for `ntn api`,
`ntn datasources`, or `ntn pages`.

## 2. Demo workspace seed

Seeded by `shared/seed.sh` under the "Sales Agent Command Center" page
(`396068cd-a3ec-81b4-9b59-ecdd3e36eaa5`). Live row counts:

```
$ ntn datasources query 081faa30-0d56-4053-a3be-702e7c026f88 --limit 100 --json  → 6 Leads
$ ntn datasources query 20592383-f833-4ce6-8f3a-b1e764bc97d0 --limit 100 --json  → 8 Prospects
$ ntn datasources query a80c8d8f-e40a-403c-94f4-6e1bd276f4bf --limit 100 --json  → 2 Call Notes
```

Seeded distributions that drive the worker assertions: 3 stale >7d (Harborline, Brightside, Atlas),
2 overdue next steps (Harborline, Atlas), 2 trigger events (Nimbus, Copperfield), 3 meetings on
2026-07-08 (Maya Chen, Derek Okafor, Priya Raghavan).

## 3. Worker: pipeline-analyst

### Offline (no network, no credentials)

```
$ npm run check   → tsc --noEmit, clean (0 errors)
$ npm test        → 35 passed, 0 failed
```

The test fixtures (`worker/test.ts`) are a byte-for-byte mirror of the seeded Prospects rows and
assert: tolerant parsing of missing properties; the staleness boundary (a row exactly `staleDays`
old is NOT stale); priority ordering `TRIGGER_EVENT > OVERDUE > DUE_SOON > GONE_QUIET`; pagination
merge and cap; and the fixture-mirror expectations (exactly 3 stalled; the 2 trigger rows rank first;
full ranked order).

### Deploy

```
$ ntn workers deploy --name pipeline-analyst
  → cloud build: npm install, tsc, bundle upload; worker ID 019f3fc2-d040-7219-a116-affcee03460f
  → registered tools: getPipelineSnapshot, getStalledProspects, getNextActions
$ ntn workers env set PROSPECTS_DATA_SOURCE_ID=20592383-f833-4ce6-8f3a-b1e764bc97d0  → ✔
$ ntn workers capabilities list  → 3 tools
```

### Remote exec against live data (deployed worker, 2026-07-08)

```
$ ntn workers exec getNextActions -d '{"horizonDays":3,"dataSourceId":null}'
```
7 actions, 0 healthy, in the exact expected order:

| # | reasonCode | prospect |
|---|---|---|
| 1 | TRIGGER_EVENT | Nimbus Health |
| 2 | TRIGGER_EVENT | Copperfield Studios |
| 3 | OVERDUE | Harborline Logistics |
| 4 | OVERDUE | Atlas Ledger |
| 5 | DUE_SOON | Lumenflow |
| 6 | DUE_SOON | Quill & Query |
| 7 | GONE_QUIET | Brightside Robotics |

```
$ ntn workers exec getStalledProspects -d '{"staleDays":7,"stage":null,"dataSourceId":null}'
```
Exactly 3 stalled, most-stale first: Brightside Robotics (18d), Harborline Logistics (14d),
Atlas Ledger (11d).

```
$ ntn workers exec getPipelineSnapshot -d '{"stage":null,"dataSourceId":null}'
```
8 prospects; per-stage counts and aging, e.g. Evaluation count 2, aging min 7 / median 10.5 / max 14.

This is the deployed worker executing in Notion's cloud against live workspace data; the output
matches the seeded distribution (aged +1 day vs. the offline fixtures because the run was on
2026-07-08). The `NOTION_API_TOKEN` used for these manual execs was set on the worker only for the
run and unset immediately after; a Custom Agent receives that token from the platform automatically,
so the deployed worker needs no token stored to function under the agent.

## 4. Embedded command verification

Every `ntn` command that appears in any artifact instantiates a syntax pattern verified against this
workspace. Inventory across all four scenarios (`grep -rhoE 'ntn [a-z]+( [a-z-]+)?' scenario-*/`):

```
ntn api / ntn api v1/...   ntn datasources query   ntn datasources resolve
ntn pages get              ntn pages create        ntn workers deploy / env / exec
```

Read-only commands (`datasources query|resolve`, `pages get`, `api ... --spec/--docs`) were executed
live during the build. Write-shaped commands (`pages create`, `api v1/pages -X PATCH`,
`api v1/comments -X POST`) match the verified patterns and were exercised by the end-to-end demo in
section 6. The `POST /v1/comments` shape was confirmed with `ntn api v1/comments -X POST --docs`
before embedding (`parent.page_id` + `rich_text`).

Worker exec payloads pass every schema field (`null` for defaults) because the `j` schema builder
marks each field required-and-nullable; the bare-payload forms were corrected repo-wide after live
exec surfaced the difference.

## 5. Cross-artifact lint

- **Bidirectional naming** — every file in each scenario's `tools/`, `skills/`, `connectors/` is
  referenced by name in that scenario's `instructions.md`, and vice versa. All four scenarios pass.
- **Skill format** — all five skill files carry exactly the six sections Goal / Inputs /
  Instructions / Output format / Quality bar / Constraints, in order (verified with code fences
  excluded).
- **Object IDs** — 17 distinct UUIDs appear across the artifacts; all 17 are present in
  `shared/demo-workspace.md`. Zero invented IDs.
- **Placeholders** — the only `[REPLACE-BEFORE-USE: ...]` markers are the SDR email signature
  (scenario 2) and the optional Slack channel name (scenario 3), each listed in its README.
- **Platform features** — every trigger, schedule option, connector, and access setting used is
  drawn from `shared/platform-context.md`; no scenario needed a substitution.

## 6. End-to-end demo (live pages left in the workspace)

Each scenario's happy path was run against live data, leaving these artifacts under the Command
Center (or, for status changes, on the seeded rows):

| Scenario | Output page | ID | Property change |
|---|---|---|---|
| 1 Warm intro | Research Brief — Maya Chen | `397068cd-a3ec-8149-b4ad-d7cbc41fcaeb` | Maya Chen lead Status → Brief Ready |
| 2 Follow-up | Follow-up Draft — Lumenflow | `397068cd-a3ec-81b2-a1a0-c392d420abb8` | Lumenflow call note Follow-up Status → Drafted |
| 3 Pipeline | Pipeline Digest — 2026-07-08 | `397068cd-a3ec-81e6-a93f-d65fda13db9f` | Comments on Harborline + Atlas (overdue) |
| 4 Meeting prep | Meeting Prep — 2026-07-08 | `397068cd-a3ec-81e0-9eba-f1ac7e0d7bf6` | — |

Direct links:

- Research Brief — Maya Chen: https://app.notion.com/p/Research-Brief-Maya-Chen-397068cda3ec8149b4add7cbc41fcaeb
- Follow-up Draft — Lumenflow: https://app.notion.com/p/Follow-up-Draft-Lumenflow-397068cda3ec81b2a1a0c392d420abb8
- Pipeline Digest — 2026-07-08: https://app.notion.com/p/Pipeline-Digest-2026-07-08-397068cda3ec81e6a93fd65fda13db9f
- Meeting Prep — 2026-07-08: https://app.notion.com/p/Meeting-Prep-2026-07-08-397068cda3ec81e09ebaf1ac7e0d7bf6

The Pipeline Digest was generated directly from the `getNextActions` and `getPipelineSnapshot`
outputs above — every Do-today / Watch line is traceable to a worker result — and one comment was
posted on each overdue row (Harborline `396068cd-a3ec-815f-9fd1-ca05197bf1d6`, Atlas
`396068cd-a3ec-81aa-b8f4-ff375742600b`) quoting the worker's reason and recommended action. The
scenario-1 and scenario-4 briefs are grounded in row data and web access; because the demo companies
are fictional (`.example`), external signals that could not be verified are flagged rather than
invented — the exact degradation behavior the skills mandate.

## 7. Repository hygiene

```
$ git ls-files | grep -iE '\.env$|workers\.json|node_modules'   → none (only .env.example tracked)
$ test -e scenario-3-pipeline/worker/.git                        → absent (scaffolded with --no-git)
```

The worker's tracked files are exactly its source and config: `src/*.ts`, `test.ts`, `package.json`,
`package-lock.json`, `tsconfig.json`, `.gitignore`, `.env.example`, `README.md`. `node_modules/`,
`dist/`, `.env`, and `workers.json` (the per-deployment state file) are gitignored.
