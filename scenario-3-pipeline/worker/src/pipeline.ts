// Pure pipeline analytics: property parsing, staleness, and ranking.
// Zero I/O in this module so every function is fully offline-testable.
// All date math is done on YYYY-MM-DD strings interpreted as UTC midnights;
// the caller supplies "today" (computed in America/New_York by the worker).

export interface ProspectRow {
	id: string;
	name: string;
	stage: string | null;
	contact: string | null;
	lastTouch: string | null; // YYYY-MM-DD
	nextStep: string | null;
	nextStepDue: string | null; // YYYY-MM-DD
	triggerEvent: string | null;
	notes: string | null;
	url: string | null;
}

export const CLOSED_STAGES = ["Closed Won", "Closed Lost"];

export function isActiveStage(stage: string | null): boolean {
	return stage !== null && !CLOSED_STAGES.includes(stage);
}

// ---------------------------------------------------------------------------
// Parsing (tolerant: any missing/malformed property becomes null)
// ---------------------------------------------------------------------------

/* eslint-disable @typescript-eslint/no-explicit-any */

function plainText(prop: any): string | null {
	const parts = prop?.rich_text ?? prop?.title;
	if (!Array.isArray(parts) || parts.length === 0) return null;
	const text = parts
		.map((part: any) => part?.plain_text ?? "")
		.join("")
		.trim();
	return text.length > 0 ? text : null;
}

function dateStart(prop: any): string | null {
	const start = prop?.date?.start;
	if (typeof start !== "string" || start.length === 0) return null;
	// Normalize datetimes to their date part.
	return start.slice(0, 10);
}

function selectName(prop: any): string | null {
	const name = prop?.select?.name;
	return typeof name === "string" && name.length > 0 ? name : null;
}

/**
 * Convert a raw Notion page object (as returned by dataSources.query) into a
 * ProspectRow. Never throws: every missing or unexpected property is null.
 */
export function parseProspectRow(page: any): ProspectRow {
	const props = page?.properties ?? {};
	return {
		id: typeof page?.id === "string" ? page.id : "",
		name: plainText(props["Name"]) ?? "(untitled)",
		stage: selectName(props["Stage"]),
		contact: plainText(props["Contact"]),
		lastTouch: dateStart(props["Last Touch"]),
		nextStep: plainText(props["Next Step"]),
		nextStepDue: dateStart(props["Next Step Due"]),
		triggerEvent: plainText(props["Trigger Event"]),
		notes: plainText(props["Notes"]),
		url: typeof page?.url === "string" ? page.url : null,
	};
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Whole days from `fromIso` to `toIso` (positive when toIso is later). */
export function daysBetween(fromIso: string, toIso: string): number {
	const from = Date.parse(`${fromIso}T00:00:00Z`);
	const to = Date.parse(`${toIso}T00:00:00Z`);
	return Math.round((to - from) / MS_PER_DAY);
}

export function daysSinceTouch(row: ProspectRow, today: string): number | null {
	return row.lastTouch === null ? null : daysBetween(row.lastTouch, today);
}

// ---------------------------------------------------------------------------
// getPipelineSnapshot
// ---------------------------------------------------------------------------

export interface StageSnapshot {
	stage: string;
	count: number;
	/** Aging stats over days-since-Last-Touch; null when no row has a Last Touch. */
	aging: { minDays: number; medianDays: number; maxDays: number } | null;
}

export interface PipelineSnapshot {
	today: string;
	totalProspects: number;
	stages: StageSnapshot[];
}

function median(sorted: number[]): number {
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 === 1
		? sorted[mid]
		: (sorted[mid - 1] + sorted[mid]) / 2;
}

export function pipelineSnapshot(
	rows: ProspectRow[],
	today: string,
	stage?: string | null,
): PipelineSnapshot {
	const scoped =
		stage != null ? rows.filter((row) => row.stage === stage) : rows;
	const byStage = new Map<string, ProspectRow[]>();
	for (const row of scoped) {
		const key = row.stage ?? "(no stage)";
		const bucket = byStage.get(key) ?? [];
		bucket.push(row);
		byStage.set(key, bucket);
	}
	const stages: StageSnapshot[] = [...byStage.entries()]
		.map(([stageName, stageRows]) => {
			const ages = stageRows
				.map((row) => daysSinceTouch(row, today))
				.filter((age): age is number => age !== null)
				.sort((a, b) => a - b);
			return {
				stage: stageName,
				count: stageRows.length,
				aging:
					ages.length === 0
						? null
						: {
								minDays: ages[0],
								medianDays: median(ages),
								maxDays: ages[ages.length - 1],
							},
			};
		})
		.sort((a, b) => a.stage.localeCompare(b.stage));
	return { today, totalProspects: scoped.length, stages };
}

// ---------------------------------------------------------------------------
// getStalledProspects
// ---------------------------------------------------------------------------

export interface StalledProspect {
	id: string;
	name: string;
	stage: string | null;
	contact: string | null;
	lastTouch: string | null;
	daysSinceTouch: number;
	nextStep: string | null;
	nextStepDue: string | null;
	reEngagementAngle: string;
	url: string | null;
}

function reEngagementAngle(row: ProspectRow): string {
	if (row.triggerEvent !== null) {
		return `Reference the trigger event on record: "${row.triggerEvent}".`;
	}
	if (row.nextStep !== null) {
		return `Revive the open next step: "${row.nextStep}".`;
	}
	if (row.notes !== null) {
		return `Pick up the thread from the notes on file: "${row.notes}".`;
	}
	return `No open thread on record — restart with a short value recap for ${row.contact ?? row.name}.`;
}

/**
 * Active-stage rows staler than `staleDays`, most-stale first.
 * Boundary rule: a row exactly `staleDays` old is NOT stale (strictly greater).
 * Rows with no Last Touch are skipped (staleness is undefined for them).
 */
export function stalledProspects(
	rows: ProspectRow[],
	today: string,
	staleDays = 7,
	stage?: string | null,
): StalledProspect[] {
	return rows
		.filter((row) => isActiveStage(row.stage))
		.filter((row) => (stage != null ? row.stage === stage : true))
		.map((row) => ({ row, age: daysSinceTouch(row, today) }))
		.filter(
			(entry): entry is { row: ProspectRow; age: number } =>
				entry.age !== null && entry.age > staleDays,
		)
		.sort(
			(a, b) =>
				b.age - a.age ||
				a.row.name.localeCompare(b.row.name) ||
				a.row.id.localeCompare(b.row.id),
		)
		.map(({ row, age }) => ({
			id: row.id,
			name: row.name,
			stage: row.stage,
			contact: row.contact,
			lastTouch: row.lastTouch,
			daysSinceTouch: age,
			nextStep: row.nextStep,
			nextStepDue: row.nextStepDue,
			reEngagementAngle: reEngagementAngle(row),
			url: row.url,
		}));
}

// ---------------------------------------------------------------------------
// getNextActions
// ---------------------------------------------------------------------------

export type ReasonCode = "TRIGGER_EVENT" | "OVERDUE" | "DUE_SOON" | "GONE_QUIET";

const REASON_PRIORITY: Record<ReasonCode, number> = {
	TRIGGER_EVENT: 0,
	OVERDUE: 1,
	DUE_SOON: 2,
	GONE_QUIET: 3,
};

export interface NextAction {
	rank: number;
	id: string;
	name: string;
	stage: string | null;
	contact: string | null;
	reasonCode: ReasonCode;
	reason: string;
	recommendedAction: string;
	nextStepDue: string | null;
	daysSinceTouch: number | null;
	url: string | null;
}

export interface NextActionsResult {
	today: string;
	horizonDays: number;
	actions: NextAction[];
	/** Active rows with nothing to do inside the horizon: the healthy list. */
	healthy: {
		id: string;
		name: string;
		stage: string | null;
		nextStepDue: string | null;
	}[];
}

const QUIET_DAYS = 7; // fixed staleness threshold for the GONE_QUIET bucket

interface Classified {
	row: ProspectRow;
	reasonCode: ReasonCode;
	age: number | null;
	dueInDays: number | null;
}

function classify(
	row: ProspectRow,
	today: string,
	horizonDays: number,
): Classified | null {
	const age = daysSinceTouch(row, today);
	const dueInDays =
		row.nextStepDue === null ? null : daysBetween(today, row.nextStepDue);
	if (row.triggerEvent !== null) {
		return { row, reasonCode: "TRIGGER_EVENT", age, dueInDays };
	}
	if (dueInDays !== null && dueInDays < 0) {
		return { row, reasonCode: "OVERDUE", age, dueInDays };
	}
	if (dueInDays !== null && dueInDays >= 0 && dueInDays <= horizonDays) {
		return { row, reasonCode: "DUE_SOON", age, dueInDays };
	}
	if (age !== null && age > QUIET_DAYS) {
		return { row, reasonCode: "GONE_QUIET", age, dueInDays };
	}
	return null; // healthy
}

function reasonText(entry: Classified): string {
	const { row, age, dueInDays } = entry;
	switch (entry.reasonCode) {
		case "TRIGGER_EVENT":
			return `Trigger event on record: "${row.triggerEvent}".`;
		case "OVERDUE":
			return `Next step due ${row.nextStepDue}, ${-(dueInDays as number)} day(s) overdue.`;
		case "DUE_SOON":
			return dueInDays === 0
				? `Next step due today (${row.nextStepDue}).`
				: `Next step due ${row.nextStepDue}, in ${dueInDays} day(s).`;
		case "GONE_QUIET":
			return `${age} day(s) since last touch and no next step scheduled.`;
	}
}

function recommendedActionText(entry: Classified): string {
	const { row, age } = entry;
	const who = row.contact ?? row.name;
	switch (entry.reasonCode) {
		case "TRIGGER_EVENT": {
			const base = `Reach out to ${who} today and reference the trigger event ("${row.triggerEvent}")`;
			return row.nextStep !== null
				? `${base}; pair it with the open next step: "${row.nextStep}".`
				: `${base}.`;
		}
		case "OVERDUE":
			return row.nextStep !== null
				? `Complete the overdue next step today: "${row.nextStep}" (was due ${row.nextStepDue}).`
				: `The next step due ${row.nextStepDue} has passed with nothing logged — contact ${who} today and set a new next step.`;
		case "DUE_SOON":
			return row.nextStep !== null
				? `Prepare "${row.nextStep}" now so it lands by ${row.nextStepDue}.`
				: `A next step is due ${row.nextStepDue} but has no description — clarify it with ${who} now.`;
		case "GONE_QUIET":
			return `Send a re-engagement note to ${who}: ${age} day(s) of silence with nothing scheduled.`;
	}
}

/** Sort key within a reason bucket; smaller sorts first. */
function urgency(entry: Classified): number {
	switch (entry.reasonCode) {
		case "TRIGGER_EVENT":
		case "OVERDUE":
		case "DUE_SOON":
			// Earlier due date first; no due date sorts last within the bucket.
			return entry.dueInDays ?? Number.MAX_SAFE_INTEGER;
		case "GONE_QUIET":
			// Most stale first.
			return -(entry.age ?? 0);
	}
}

export function nextActions(
	rows: ProspectRow[],
	today: string,
	horizonDays = 3,
): NextActionsResult {
	const active = rows.filter((row) => isActiveStage(row.stage));
	const classified: Classified[] = [];
	const healthy: NextActionsResult["healthy"] = [];
	for (const row of active) {
		const entry = classify(row, today, horizonDays);
		if (entry === null) {
			healthy.push({
				id: row.id,
				name: row.name,
				stage: row.stage,
				nextStepDue: row.nextStepDue,
			});
		} else {
			classified.push(entry);
		}
	}
	classified.sort(
		(a, b) =>
			REASON_PRIORITY[a.reasonCode] - REASON_PRIORITY[b.reasonCode] ||
			urgency(a) - urgency(b) ||
			a.row.name.localeCompare(b.row.name) ||
			a.row.id.localeCompare(b.row.id),
	);
	healthy.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
	const actions = classified.map((entry, index) => ({
		rank: index + 1,
		id: entry.row.id,
		name: entry.row.name,
		stage: entry.row.stage,
		contact: entry.row.contact,
		reasonCode: entry.reasonCode,
		reason: reasonText(entry),
		recommendedAction: recommendedActionText(entry),
		nextStepDue: entry.row.nextStepDue,
		daysSinceTouch: entry.age,
		url: entry.row.url,
	}));
	return { today, horizonDays, actions, healthy };
}
