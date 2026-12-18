import { type Tone, tones } from "./tones";

export type LabelId = "ready" | "changes" | "human" | "blocked" | "merged";

export interface Station {
	name: string;
	who: string;
}

export interface Step {
	station: number;
	label: LabelId;
	actor: string;
	text: string;
}

export interface Run {
	id: string;
	name: string;
	end: string;
	steps: Step[];
}

export const stations: Station[] = [
	{ name: "Intake", who: "You" },
	{ name: "Spec", who: "Spec agent" },
	{ name: "Build", who: "Build agent" },
	{ name: "Verify", who: "CI" },
	{ name: "Review", who: "Review agent" },
	{ name: "Merge", who: "You" },
];

export const REVIEW = 4;
export const MAX_ROUNDS = 3;

const labelTones: Record<LabelId, Tone> = {
	ready: "blue",
	changes: "amber",
	human: "violet",
	blocked: "rose",
	merged: "teal",
};

export const labelText = (label: LabelId) =>
	label === "merged" ? "merged" : `factory:${label}`;

export const labelTone = (label: LabelId) => tones[labelTones[label]];

const start: Step[] = [
	{ station: 0, label: "ready", actor: "You", text: "add factory:ready to issue #42" },
	{ station: 1, label: "ready", actor: "Spec agent", text: "writes three acceptance criteria" },
	{ station: 2, label: "ready", actor: "Build agent", text: "opens PR #43 on factory/42-search-accents" },
];

const merge: Step = {
	station: 5,
	label: "merged",
	actor: "You",
	text: "merge PR #43, the issue closes",
};

export const runs: Run[] = [
	{
		id: "clean",
		name: "Clean run",
		end: "Merged on the first round",
		steps: [
			...start,
			{ station: 3, label: "ready", actor: "CI", text: "typecheck, lint and tests pass" },
			{ station: 4, label: "human", actor: "Review agent", text: "matches the spec, hands it to you" },
			merge,
		],
	},
	{
		id: "changes",
		name: "Changes requested",
		end: "Merged on the second round",
		steps: [
			...start,
			{ station: 3, label: "ready", actor: "CI", text: "typecheck, lint and tests pass" },
			{ station: 4, label: "changes", actor: "Review agent", text: "no test covers accented queries" },
			{ station: 2, label: "changes", actor: "Build agent", text: "adds the test, pushes to the same branch" },
			{ station: 3, label: "changes", actor: "CI", text: "everything passes, new test included" },
			{ station: 4, label: "human", actor: "Review agent", text: "the spec is covered now, hands it to you" },
			merge,
		],
	},
	{
		id: "blocked",
		name: "Blocked",
		end: "Stopped at the limit, nothing merged",
		steps: [
			...start,
			{ station: 3, label: "ready", actor: "CI", text: "one test fails" },
			{ station: 4, label: "changes", actor: "Review agent", text: "CI failed, sends it back" },
			{ station: 2, label: "changes", actor: "Build agent", text: "tries a fix and pushes" },
			{ station: 3, label: "changes", actor: "CI", text: "the same test fails" },
			{ station: 4, label: "changes", actor: "Review agent", text: "still failing, sends it back" },
			{ station: 2, label: "changes", actor: "Build agent", text: "tries another fix" },
			{ station: 3, label: "changes", actor: "CI", text: "fails again" },
			{ station: 4, label: "blocked", actor: "Review agent", text: "third round, stops and pings you" },
		],
	},
];
