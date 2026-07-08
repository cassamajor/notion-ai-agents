// Offline tests for pipeline-analyst. No network, no Notion credentials.
// Fixtures mirror the seeded Prospects distribution in the demo workspace
// (8 rows, "today" = 2026-07-07 in America/New_York).
// Run: npm test  (or: npx tsx test.ts)

import { collectPaginated } from "./src/notion.js";
import {
	daysBetween,
	nextActions,
	parseProspectRow,
	pipelineSnapshot,
	stalledProspects,
	type ProspectRow,
} from "./src/pipeline.js";

let passed = 0;
let failed = 0;

function ok(name: string, cond: boolean) {
	if (cond) {
		passed++;
		console.log(`  ok   ${name}`);
	} else {
		failed++;
		console.log(`  FAIL ${name}`);
	}
}

const TODAY = "2026-07-07";

// ---------------------------------------------------------------------------
// Raw-page fixture builders (Notion API property shapes)
// ---------------------------------------------------------------------------

function rawPage(
	id: string,
	name: string,
	stage: string | null,
	lastTouch: string | null,
	nextStep: string | null,
	nextStepDue: string | null,
	triggerEvent: string | null,
	contact: string | null = null,
	notes: string | null = null,
) {
	const text = (content: string | null) =>
		content === null
			? { rich_text: [], type: "rich_text" }
			: { rich_text: [{ plain_text: content, type: "text" }], type: "rich_text" };
	return {
		id,
		object: "page",
		url: `https://example.invalid/${id}`,
		properties: {
			Name:
				name.length > 0
					? { title: [{ plain_text: name }], type: "title" }
					: { title: [], type: "title" },
			Stage:
				stage === null
					? { select: null, type: "select" }
					: { select: { name: stage }, type: "select" },
			Contact: text(contact),
			"Last Touch":
				lastTouch === null
					? { date: null, type: "date" }
					: { date: { start: lastTouch, end: null }, type: "date" },
			"Next Step": text(nextStep),
			"Next Step Due":
				nextStepDue === null
					? { date: null, type: "date" }
					: { date: { start: nextStepDue, end: null }, type: "date" },
			"Trigger Event": text(triggerEvent),
			Notes: text(notes),
		},
	};
}

// Mirror of the seeded Prospects rows (values from the live demo workspace).
const seedPages = [
	rawPage("p-verdant", "Verdant Grid", "Closed Won", "2026-06-30", null, null, null, "Sam Idowu — VP Engineering"),
	rawPage("p-copperfield", "Copperfield Studios", "Evaluation", "2026-07-01", "Share AI meeting-notes demo recording", "2026-07-11", "New VP Product hired (ex-Figma), started 2026-07-01", "Elena Voss — Head of Product Ops"),
	rawPage("p-quill", "Quill & Query", "New", "2026-07-06", "Qualify via intro call", "2026-07-10", null, "Jonah Fields — CEO"),
	rawPage("p-atlas", "Atlas Ledger", "Discovery", "2026-06-27", "Schedule technical deep-dive with platform team", "2026-07-04", null, "Sofia Marek — Director of PMO"),
	rawPage("p-brightside", "Brightside Robotics", "Contacted", "2026-06-20", null, null, null, "Tom Alvarez — COO"),
	rawPage("p-nimbus", "Nimbus Health", "Proposal", "2026-07-05", "Send revised quote with Enterprise AI add-on", "2026-07-09", "Announced $40M Series B on 2026-07-03", "Priya Raghavan — VP Product"),
	rawPage("p-harborline", "Harborline Logistics", "Evaluation", "2026-06-24", "Follow up on 20-seat pilot feedback", "2026-07-02", null, "Derek Okafor — Head of Operations", "Pilot team went quiet after week 2"),
	rawPage("p-lumenflow", "Lumenflow", "Discovery", "2026-07-06", "Send security one-pager + SE intro", "2026-07-08", null, "Maya Chen — VP Engineering, Product & Design"),
];

const seedRows: ProspectRow[] = seedPages.map(parseProspectRow);

// ---------------------------------------------------------------------------
// Tolerant parsing
// ---------------------------------------------------------------------------

console.log("parseProspectRow is tolerant of missing properties:");
const bare = parseProspectRow({ id: "p-bare", properties: {} });
ok("empty properties do not throw", bare.id === "p-bare");
ok("missing title falls back", bare.name === "(untitled)");
ok("missing stage is null", bare.stage === null);
ok("missing dates are null", bare.lastTouch === null && bare.nextStepDue === null);
ok("missing rich_text is null", bare.nextStep === null && bare.triggerEvent === null);
const nully = parseProspectRow(null);
ok("null page does not throw", nully.stage === null && nully.name === "(untitled)");
ok(
	"empty rich_text array is null, not empty string",
	parseProspectRow(rawPage("p-x", "X", "New", null, null, null, null)).triggerEvent === null,
);
ok(
	"datetime start is normalized to a date",
	parseProspectRow({
		id: "p-dt",
		properties: { "Last Touch": { date: { start: "2026-07-01T09:30:00.000-04:00" } } },
	}).lastTouch === "2026-07-01",
);

console.log("daysBetween:");
ok("same day is 0", daysBetween("2026-07-07", "2026-07-07") === 0);
ok("a week is 7", daysBetween("2026-06-30", "2026-07-07") === 7);
ok("negative when reversed", daysBetween("2026-07-08", "2026-07-07") === -1);

// ---------------------------------------------------------------------------
// Staleness boundary
// ---------------------------------------------------------------------------

console.log("stalledProspects staleness boundary (exactly staleDays is NOT stale):");
const boundaryRows: ProspectRow[] = [
	parseProspectRow(rawPage("p-7d", "Exactly Seven", "Discovery", "2026-06-30", null, null, null)),
	parseProspectRow(rawPage("p-8d", "Eight Days", "Discovery", "2026-06-29", null, null, null)),
];
const boundaryStalled = stalledProspects(boundaryRows, TODAY, 7);
ok("row exactly 7 days old is not stale", !boundaryStalled.some((r) => r.id === "p-7d"));
ok("row 8 days old is stale", boundaryStalled.some((r) => r.id === "p-8d"));
ok(
	"row with no Last Touch is skipped",
	stalledProspects([parseProspectRow(rawPage("p-nt", "No Touch", "New", null, null, null, null))], TODAY, 7).length === 0,
);

// ---------------------------------------------------------------------------
// Fixture-mirror expectations
// ---------------------------------------------------------------------------

console.log("stalledProspects against the seed mirror:");
const stalled = stalledProspects(seedRows, TODAY, 7);
ok("exactly 3 stalled rows", stalled.length === 3);
ok(
	"most-stale first: Brightside (17d), Harborline (13d), Atlas (10d)",
	stalled.map((r) => r.name).join(", ") ===
		"Brightside Robotics, Harborline Logistics, Atlas Ledger",
);
ok(
	"daysSinceTouch computed: 17, 13, 10",
	stalled.map((r) => r.daysSinceTouch).join(",") === "17,13,10",
);
ok(
	"Closed Won (Verdant Grid, 7d) excluded even beyond threshold at staleDays=5",
	!stalledProspects(seedRows, TODAY, 5).some((r) => r.name === "Verdant Grid"),
);
ok(
	"stage filter narrows results",
	stalledProspects(seedRows, TODAY, 7, "Evaluation").map((r) => r.name).join(",") ===
		"Harborline Logistics",
);
ok(
	"every stalled row has a non-empty re-engagement angle",
	stalled.every((r) => r.reEngagementAngle.length > 0),
);

console.log("nextActions against the seed mirror:");
const queue = nextActions(seedRows, TODAY, 3);
const codes = queue.actions.map((a) => a.reasonCode);
ok(
	"the 2 trigger-event rows rank first",
	queue.actions[0]?.reasonCode === "TRIGGER_EVENT" &&
		queue.actions[1]?.reasonCode === "TRIGGER_EVENT" &&
		codes.filter((c) => c === "TRIGGER_EVENT").length === 2,
);
ok(
	"trigger rows are Nimbus Health then Copperfield Studios (due-date tiebreak)",
	queue.actions[0]?.name === "Nimbus Health" &&
		queue.actions[1]?.name === "Copperfield Studios",
);
ok(
	"full expected order",
	queue.actions.map((a) => a.name).join(", ") ===
		"Nimbus Health, Copperfield Studios, Harborline Logistics, Atlas Ledger, Lumenflow, Quill & Query, Brightside Robotics",
);
ok(
	"reason codes in expected buckets",
	codes.join(",") ===
		"TRIGGER_EVENT,TRIGGER_EVENT,OVERDUE,OVERDUE,DUE_SOON,DUE_SOON,GONE_QUIET",
);
ok(
	"priority ordering TRIGGER_EVENT > OVERDUE > DUE_SOON > GONE_QUIET is monotone",
	codes.every(
		(code, i) =>
			i === 0 ||
			["TRIGGER_EVENT", "OVERDUE", "DUE_SOON", "GONE_QUIET"].indexOf(codes[i - 1]) <=
				["TRIGGER_EVENT", "OVERDUE", "DUE_SOON", "GONE_QUIET"].indexOf(code),
	),
);
ok("Closed Won excluded from the queue", !queue.actions.some((a) => a.name === "Verdant Grid"));
ok(
	"every action has rank, reason, and a recommendedAction sentence",
	queue.actions.every(
		(a, i) => a.rank === i + 1 && a.reason.length > 0 && a.recommendedAction.length > 0,
	),
);
ok("healthy list is empty for the seed (every active row needs attention)", queue.healthy.length === 0);
ok(
	"widening the horizon keeps rows in one bucket only",
	nextActions(seedRows, TODAY, 30).actions.length === 7,
);

console.log("pipelineSnapshot against the seed mirror:");
const snapshot = pipelineSnapshot(seedRows, TODAY);
ok("total is 8", snapshot.totalProspects === 8);
const evalStage = snapshot.stages.find((s) => s.stage === "Evaluation");
ok(
	"Evaluation: 2 rows, aging min 6 / median 9.5 / max 13",
	evalStage?.count === 2 &&
		evalStage.aging?.minDays === 6 &&
		evalStage.aging?.medianDays === 9.5 &&
		evalStage.aging?.maxDays === 13,
);
ok(
	"stage scope returns only that stage",
	pipelineSnapshot(seedRows, TODAY, "Proposal").stages.length === 1 &&
		pipelineSnapshot(seedRows, TODAY, "Proposal").totalProspects === 1,
);

// ---------------------------------------------------------------------------
// Pagination merge
// ---------------------------------------------------------------------------

console.log("collectPaginated:");
const pages = [
	{ results: [1, 2, 3], has_more: true, next_cursor: "c1" },
	{ results: [4, 5], has_more: true, next_cursor: "c2" },
	{ results: [6], has_more: false, next_cursor: null },
];
const cursorsSeen: (string | null)[] = [];
const merged = await collectPaginated(async (cursor) => {
	cursorsSeen.push(cursor);
	return pages[cursorsSeen.length - 1];
}, 100);
ok("merges all pages in order", merged.join(",") === "1,2,3,4,5,6");
ok("passes cursors through", cursorsSeen.join("|") === "|c1|c2");
const capped = await collectPaginated(async (cursor) => {
	return cursor === null
		? { results: [1, 2, 3], has_more: true, next_cursor: "c1" }
		: { results: [4, 5, 6], has_more: true, next_cursor: "c2" };
}, 4);
ok("caps merged results and stops fetching", capped.join(",") === "1,2,3,4");

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
