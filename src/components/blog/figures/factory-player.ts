import { swapText } from "./swap-text";
import {
	labelText,
	labelTone,
	MAX_ROUNDS,
	REVIEW,
	type Run,
	runs,
	type Step,
	stations,
} from "./factory-runs";

const STEP_MS = 1300;
const LOG_LINES = 6;

/** Animates issue #42 through the stations of one factory figure. */
export function mountFactory(figure: HTMLElement) {
	const track = figure.querySelector<HTMLElement>("[data-track]");
	const issue = figure.querySelector<HTMLElement>("[data-issue]");
	const chip = figure.querySelector<HTMLElement>("[data-label]");
	const log = figure.querySelector<HTMLElement>("[data-log]");
	const status = figure.querySelector("[data-status-text]");
	const nodes = [...figure.querySelectorAll<HTMLElement>("[data-station]")];
	const buttons = [...figure.querySelectorAll<HTMLButtonElement>("[data-run]")];
	if (!track || !issue || !chip || !log) return;

	let token = 0;
	let current = 0;

	const place = () => {
		const node = nodes[current]?.querySelector(".factory-node");
		if (!node) return;
		const box = track.getBoundingClientRect();
		const dot = node.getBoundingClientRect();
		const half = { x: issue.offsetWidth / 2, y: issue.offsetHeight / 2 };
		const clamp = (value: number, min: number, max: number) =>
			Math.min(Math.max(value, min), Math.max(min, max));
		const x = clamp(dot.left + dot.width / 2 - box.left, half.x, box.width - half.x);
		const y = clamp(dot.top + dot.height / 2 - box.top, half.y, box.height - half.y);
		issue.style.setProperty("--x", `${x}px`);
		issue.style.setProperty("--y", `${y}px`);
	};

	const addLine = (step: Step, changed: boolean) => {
		const line = document.createElement("li");
		line.className = "factory-line";
		line.style.setProperty("--tone", labelTone(step.label));
		line.innerHTML = '<span class="factory-actor"></span><span class="factory-text"></span>';
		line.children[0].textContent = step.actor;
		line.children[1].textContent = step.text;
		if (changed) {
			const tag = document.createElement("span");
			tag.className = "factory-tag";
			tag.textContent = labelText(step.label);
			line.append(tag);
		}
		log.append(line);
		while (log.children.length > LOG_LINES) log.firstElementChild?.remove();
	};

	const show = (step: Step, previous: Step | undefined, round: number) => {
		current = step.station;
		const seen = new Set(nodes.filter((n) => n.dataset.state !== "idle").map((n) => nodes.indexOf(n)));
		nodes.forEach((node, index) => {
			if (index === current) node.dataset.state = "active";
			else node.dataset.state = seen.has(index) ? "done" : "idle";
		});
		figure.style.setProperty("--tone", labelTone(step.label));
		swapText(chip, labelText(step.label));
		place();
		addLine(step, !previous || previous.label !== step.label);
		const text =
			step.station === REVIEW ? `Review round ${round} of ${MAX_ROUNDS}` : stations[step.station].name;
		swapText(status, text);
	};

	const play = async (run: Run) => {
		const mine = ++token;
		buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.run === run.id)));
		for (const node of nodes) node.dataset.state = "idle";
		log.replaceChildren();
		let round = 0;
		for (const [index, step] of run.steps.entries()) {
			if (mine !== token) return;
			if (step.station === REVIEW) round += 1;
			show(step, run.steps[index - 1], round);
			await new Promise((resolve) => setTimeout(resolve, STEP_MS));
		}
		if (mine === token) swapText(status, run.end);
	};

	buttons.forEach((button) => {
		button.addEventListener("click", () => {
			const run = runs.find((r) => r.id === button.dataset.run);
			if (run) play(run);
		});
	});

	new ResizeObserver(place).observe(track);

	const observer = new IntersectionObserver(
		(entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			observer.disconnect();
			if (token === 0) play(runs[0]);
		},
		{ threshold: 0.5 },
	);
	observer.observe(figure);
}
