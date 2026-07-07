#!/usr/bin/env bash
set -euo pipefail

# Seeds the "Sales Agent Command Center" demo workspace for the Notion Sales Agent
# Build Challenge submission.
#
# Requirements: ntn (authenticated via `ntn login`), jq.
# Optional: PARENT_PAGE_ID — reuse an existing hub page instead of creating a new
# workspace-level page.
#
# Re-running creates a fresh tree each time (not idempotent by design — it's a demo).
# Note: workspace-level pages cannot be trashed via the API; delete the hub manually
# in the Notion UI if you re-seed.

SEED_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DATA_DIR="$SEED_DIR/seed-data"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

command -v ntn >/dev/null || { echo "ntn not found" >&2; exit 1; }
command -v jq  >/dev/null || { echo "jq not found"  >&2; exit 1; }

# POST $1 with body from $TMP/body.json into $TMP/resp.json, 3 tries.
api_post() {
  local path="$1" n=0
  while true; do
    if ntn api "$path" -d @"$TMP/body.json" >"$TMP/resp.json" 2>"$TMP/err.txt"; then
      return 0
    fi
    n=$((n + 1))
    if [ "$n" -ge 3 ]; then
      echo "FAILED after 3 attempts: POST $path" >&2
      cat "$TMP/err.txt" >&2
      return 1
    fi
    sleep 2
  done
}

SUMMARY=("| Object | ID |" "|---|---|")

echo "== 1/3 Command Center page =="
if [ -n "${PARENT_PAGE_ID:-}" ]; then
  CC_ID="$PARENT_PAGE_ID"
  echo "Reusing PARENT_PAGE_ID=$CC_ID"
else
  ntn pages create --content "$(cat "$DATA_DIR/command-center.md")" --json >"$TMP/resp.json"
  CC_ID="$(jq -r '.id' "$TMP/resp.json")"
  echo "Created workspace-level page: $CC_ID (organize it in the UI as you like)"
fi
SUMMARY+=("| Command Center page | $CC_ID |")

seed_db() { # $1=slug (matches db-<slug>.json / rows-<slug>.json)  $2=display name
  local slug="$1" name="$2" db_id ds_id total i row_id title
  echo "== Database: $name =="
  jq --arg pid "$CC_ID" '. + {parent: {type: "page_id", page_id: $pid}}' \
    "$DATA_DIR/db-$slug.json" >"$TMP/body.json"
  api_post v1/databases
  db_id="$(jq -r '.id' "$TMP/resp.json")"
  ds_id="$(jq -r '.data_sources[0].id // empty' "$TMP/resp.json")"
  if [ -z "$ds_id" ]; then
    ds_id="$(ntn datasources resolve "$db_id" --json | jq -r '.data_sources[0].id // .[0].id // .id')"
  fi
  echo "   database=$db_id data_source=$ds_id"
  SUMMARY+=("| $name database | $db_id |" "| $name data source | $ds_id |")

  total="$(jq 'length' "$DATA_DIR/rows-$slug.json")"
  i=0
  while [ "$i" -lt "$total" ]; do
    jq --arg ds "$ds_id" --argjson i "$i" \
      '.[$i] + {parent: {type: "data_source_id", data_source_id: $ds}}' \
      "$DATA_DIR/rows-$slug.json" >"$TMP/body.json"
    api_post v1/pages
    row_id="$(jq -r '.id' "$TMP/resp.json")"
    title="$(jq -r '[.properties[] | select(.type == "title")][0].title[0].plain_text // "?"' "$TMP/resp.json")"
    echo "   row: $title -> $row_id"
    SUMMARY+=("| $name row: $title | $row_id |")
    i=$((i + 1))
  done

  echo "   verify: querying data source..."
  ntn datasources query "$ds_id" --limit 100 --json >"$TMP/query.json"
  echo "   verify: $(jq -r 'if type == "array" then length else ((.results // .pages // []) | length) end' "$TMP/query.json") rows queryable"
}

echo "== 2/3 Databases + rows =="
seed_db leads "Leads"
seed_db prospects "Prospects"
seed_db call-notes "Call Notes"

echo "== 3/3 Summary (paste into shared/demo-workspace.md) =="
printf '%s\n' "${SUMMARY[@]}"
