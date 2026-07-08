// pipeline-analyst — read-only pipeline analytics tools for the
// Pipeline Operator agent. Worker and tool definitions only; the Notion I/O
// lives in src/notion.ts and the pure analytics in src/pipeline.ts.

import { Worker } from "@notionhq/workers";
import { j } from "@notionhq/workers/schema-builder";
import type { JSONValue } from "@notionhq/workers/types";

import {
	MISSING_DATA_SOURCE_ERROR,
	queryProspects,
	resolveDataSourceId,
} from "./notion.js";
import { nextActions, pipelineSnapshot, stalledProspects } from "./pipeline.js";

const worker = new Worker();
export default worker;

/** Today's date (YYYY-MM-DD) in the workspace timezone, America/New_York. */
function todayInNewYork(): string {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "America/New_York",
	}).format(new Date());
}

// Hand the agent a readable {error} instead of throwing, so it can correct itself.
// Results are plain JSON-serializable objects; the cast narrows them to JSONValue.
async function safely(fn: () => Promise<unknown>): Promise<JSONValue> {
	try {
		return (await fn()) as JSONValue;
	} catch (error) {
		return { error: error instanceof Error ? error.message : String(error) };
	}
}

worker.tool("getPipelineSnapshot", {
	title: "Get Pipeline Snapshot",
	description:
		"Per-stage counts and aging stats (min/median/max days since Last Touch) for the Prospects pipeline. Optionally scope to a single stage. Read-only.",
	schema: j.object({
		stage: j
			.string()
			.nullable()
			.describe(
				"Restrict the snapshot to this exact Stage value, e.g. 'Discovery'. Omit for all stages.",
			),
		dataSourceId: j
			.string()
			.nullable()
			.describe(
				"Prospects data source ID. Defaults to the PROSPECTS_DATA_SOURCE_ID environment variable.",
			),
	}),
	hints: { readOnlyHint: true },
	execute: async ({ stage, dataSourceId }, { notion }) =>
		safely(async () => {
			const resolved = resolveDataSourceId(dataSourceId);
			if (resolved === null) return { error: MISSING_DATA_SOURCE_ERROR };
			const rows = await queryProspects(notion, resolved);
			return pipelineSnapshot(rows, todayInNewYork(), stage);
		}),
});

worker.tool("getStalledProspects", {
	title: "Get Stalled Prospects",
	description:
		"Active-stage prospects whose Last Touch is older than the staleness threshold (default 7 days; a row exactly at the threshold is not stale), most-stale first, each with days since touch and a re-engagement angle. Closed Won/Closed Lost are excluded. Read-only.",
	schema: j.object({
		staleDays: j
			.number()
			.nullable()
			.describe(
				"Staleness threshold in days. Default 7. A prospect is stalled only when days since Last Touch is strictly greater than this.",
			),
		stage: j
			.string()
			.nullable()
			.describe(
				"Restrict results to this exact Stage value, e.g. 'Evaluation'. Omit for all active stages.",
			),
		dataSourceId: j
			.string()
			.nullable()
			.describe(
				"Prospects data source ID. Defaults to the PROSPECTS_DATA_SOURCE_ID environment variable.",
			),
	}),
	hints: { readOnlyHint: true },
	execute: async ({ staleDays, stage, dataSourceId }, { notion }) =>
		safely(async () => {
			const resolved = resolveDataSourceId(dataSourceId);
			if (resolved === null) return { error: MISSING_DATA_SOURCE_ERROR };
			const rows = await queryProspects(notion, resolved);
			return {
				today: todayInNewYork(),
				staleDays: staleDays ?? 7,
				stalled: stalledProspects(
					rows,
					todayInNewYork(),
					staleDays ?? 7,
					stage,
				),
			};
		}),
});

worker.tool("getNextActions", {
	title: "Get Next Actions",
	description:
		"Ranked action queue for the Prospects pipeline: trigger-event rows first, then overdue next steps, then next steps due within the horizon, then gone-quiet prospects. Each item carries a reasonCode (TRIGGER_EVENT | OVERDUE | DUE_SOON | GONE_QUIET), a reason, and a recommendedAction sentence. Also returns the healthy list. Read-only.",
	schema: j.object({
		horizonDays: j
			.number()
			.nullable()
			.describe(
				"How many days ahead counts as due soon. Default 3 (a next step due within 3 days of today is DUE_SOON).",
			),
		dataSourceId: j
			.string()
			.nullable()
			.describe(
				"Prospects data source ID. Defaults to the PROSPECTS_DATA_SOURCE_ID environment variable.",
			),
	}),
	hints: { readOnlyHint: true },
	execute: async ({ horizonDays, dataSourceId }, { notion }) =>
		safely(async () => {
			const resolved = resolveDataSourceId(dataSourceId);
			if (resolved === null) return { error: MISSING_DATA_SOURCE_ERROR };
			const rows = await queryProspects(notion, resolved);
			return nextActions(rows, todayInNewYork(), horizonDays ?? 3);
		}),
});
