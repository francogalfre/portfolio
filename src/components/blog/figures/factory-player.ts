import { swapText } from "./swap-text";
import { labelText, labelTone, MAX_ROUNDS, REVIEW, type Run, runs, type Step, stations } from "./factory-runs";

const STEP_MS = 1600;

/** Moves issue #42 through the stations of one factory figure. */
export function mountFactory(figure: HTMLElement) {
	const chip = figure.querySelector<HTMLElement>("[data-label]");
	const now = figure.querySelector<HTMLElement>("[data-now]");
	const actor = figure.querySelector<HTMLElement>("[data-actor]");
	const text = figure.querySelector<HTMLElement>("[data-text]");
	const status = figure.querySelector("[data-status-text]");
	const nodes = [...figure.querySelectorAll<HTMLElement>("[data-station]")];
	const buttons = [...figure.querySelectorAll<HTMLButtonElement>("[data-run]")];
	if (!chip || !now || !actor || !text) return;

	let token = 0;
	const last = stations.length - 1;

	const show = (step: Step, round: number) => {
		nodes.forEach((node, index) => {
			if (index === step.station) node.dataset.state = "active";
			else if (node.dataset.state === "active") node.dataset.state = "done";
		});
		figure.style.setProperty("--tone", labelTone(step.label));
		figure.style.setProperty("--p", String(step.station / last));
		swapText(chip, labelText(step.label));

		actor.textContent = step.actor;
		text.textContent = step.text;
		now.classList.remove("is-swapping");
		void now.offsetWidth;
		now.classList.add("is-swapping");

		const label = step.station === REVIEW ? `Review round ${round} of ${MAX_ROUNDS}` : stations[step.station].name;
		swapText(status, label);
	};

	const play = async (run: Run) => {
		const mine = ++token;
		buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.run === run.id)));
		for (const node of nodes) node.dataset.state = "idle";
		let round = 0;
		for (const step of run.steps) {
			if (mine !== token) return;
			if (step.station === REVIEW) round += 1;
			show(step, round);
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
