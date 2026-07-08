// The single Notion I/O path for this worker: a paginated query helper over
// notion.dataSources.query, plus data-source-ID resolution.
// The injected client (@notionhq/client v5+) has dataSources.query natively.

import type { Client } from "@notionhq/client";

import { parseProspectRow, type ProspectRow } from "./pipeline.js";

/** Hard cap on merged results across pages. */
export const MAX_RESULTS = 100;

export interface Page<T> {
	results: T[];
	has_more: boolean;
	next_cursor: string | null;
}

/**
 * Merge paginated results until exhausted or `cap` items are collected.
 * Pure pagination logic (the fetcher is injected) so it is offline-testable.
 */
export async function collectPaginated<T>(
	fetchPage: (cursor: string | null) => Promise<Page<T>>,
	cap = MAX_RESULTS,
): Promise<T[]> {
	const merged: T[] = [];
	let cursor: string | null = null;
	for (;;) {
		const page = await fetchPage(cursor);
		merged.push(...page.results);
		if (merged.length >= cap || !page.has_more || page.next_cursor === null) {
			break;
		}
		cursor = page.next_cursor;
	}
	return merged.slice(0, cap);
}

/**
 * Resolution order for the Prospects data source ID:
 * per-call input, else env PROSPECTS_DATA_SOURCE_ID, else null (caller
 * returns an {error} object).
 */
export function resolveDataSourceId(
	input: string | null | undefined,
): string | null {
	if (typeof input === "string" && input.trim().length > 0) {
		return input.trim();
	}
	const fromEnv = process.env.PROSPECTS_DATA_SOURCE_ID;
	if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
		return fromEnv.trim();
	}
	return null;
}

export const MISSING_DATA_SOURCE_ERROR =
	"No data source ID: pass dataSourceId or set the PROSPECTS_DATA_SOURCE_ID environment variable.";

/** Fetch every prospect row (capped at MAX_RESULTS) and parse tolerantly. */
export async function queryProspects(
	notion: Client,
	dataSourceId: string,
): Promise<ProspectRow[]> {
	const pages = await collectPaginated(async (cursor) => {
		const response = await notion.dataSources.query({
			data_source_id: dataSourceId,
			page_size: MAX_RESULTS,
			...(cursor !== null ? { start_cursor: cursor } : {}),
		});
		return {
			results: response.results,
			has_more: response.has_more,
			next_cursor: response.next_cursor,
		};
	});
	return pages.map(parseProspectRow);
}
