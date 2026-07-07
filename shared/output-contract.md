# Output Contract — Scenario Package

Every scenario folder delivers exactly this structure (kebab-case filenames):

```
<scenario-folder>/
├── README.md                    # how the agent works + UI setup + demo walkthrough
├── instructions.md              # paste-ready agent system prompt
├── triggers.md                  # trigger configuration + rationale
├── schedules.md                 # schedule configuration + rationale (or explicit "none")
├── settings.md                  # access scope, web access, anything not captured elsewhere
├── tools/<tool-name>.md         # one file per tool the agent uses
├── connectors/<connector>.md    # one file per OPTIONAL connector
└── skills/<skill-name>.md       # one file per skill
```

(Scenario 3 additionally contains `worker/` — a deployable TypeScript worker project — per its
scenario brief.)

## Write scope (hard rule)

Write only inside your own scenario folder. Never touch `shared/`, other scenario folders, or
repo-root files. Run no git commands. Make no writes to the Notion workspace: only read-only
`ntn` commands are permitted while building and validating artifacts (`ntn api ls`,
`ntn api <path> --spec`, `ntn api <path> --docs`, `ntn datasources query|resolve`,
`ntn pages get`, `ntn whoami`, `ntn <cmd> --help`).

## File requirements

### README.md

- What the agent does (2–3 paragraphs, plain language, SDR-first).
- Architecture at a glance: data in → reasoning → outputs; name the backing database.
- **Notion UI configuration checklist**: exact ordered steps to configure the agent from these
  files (Instructions ← instructions.md; Skills pages ← skills/\*.md; Triggers ← triggers.md;
  Schedule ← schedules.md; Access ← settings.md; connect worker tools if any).
- Demo walkthrough using the real object IDs from the workspace context.
- File map of this folder.

### instructions.md

The exact paste-ready text for the agent's Instructions field. Must define:

- What "done" looks like for a complete run.
- Output format and destination (which page/database outputs go to).
- Boundaries: what the agent must never do.
- Edge cases: missing/ambiguous inputs, empty query results, web unavailable, etc.

Only reference capabilities that exist as files in this folder (see naming consistency).

### triggers.md

Chosen trigger type(s) — only from the closed platform list — with filters and a short rationale
each. If an obvious trigger type is intentionally not used, say why in one sentence.

### schedules.md

Frequency + time + timezone (America/New_York) with rationale, or an explicit "No schedule" with
rationale.

### settings.md

Everything not captured elsewhere: content access grants (pages/databases by name and ID), web
access ON/OFF with reason, Slack channel scopes if applicable, worker tool connections, any other
configuration switches.

### tools/<tool-name>.md

One file per tool referenced by instructions.md.

- For ntn-CLI-based capabilities: the exact verified command(s), inputs, expected output, and
  failure handling.
- For worker tools: tool key, input schema, output shape, and an example `ntn workers exec`
  invocation.

### connectors/<connector-name>.md

One file per OPTIONAL connector: which official connector, what it adds beyond the core loop,
setup steps, and the fallback when it is not connected (the core loop must still work).

### skills/<skill-name>.md

Exactly six sections, in order: `## Goal`, `## Inputs`, `## Instructions`, `## Output format`,
`## Quality bar`, `## Constraints`.

## Naming consistency (bidirectional)

Every capability name used in instructions.md must match a filename in tools/, connectors/, or
skills/ (kebab-case), and every file in those folders must be referenced from instructions.md.

## Quality bar

- An SDR can configure the working agent in the Notion UI from these files in under ten minutes.
- A skeptical technical reviewer finds zero invented platform features and zero broken commands.
- Every `ntn` command embedded in any artifact is verified (`--help` / `ntn api ls` / `--spec`)
  and, when read-only, actually executed against the live workspace before inclusion.
