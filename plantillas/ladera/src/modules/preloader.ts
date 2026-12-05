import { MOTION } from "../config";
import { one, wait } from "../lib/dom";

export type Preloader = {
	report: (share: number) => void;
	finish: () => Promise<void>;
};

export function createPreloader(): Preloader {
	const root = one<HTMLElement>(".preloader");
	const counter = one<HTMLElement>("[data-count]");
	const started = performance.now();
	let target = 0;
	let shown = 0;
	let raf = 0;

	const tick = (): void => {
		shown += (target - shown) * 0.12;
		if (target - shown < 0.5) {
			shown = target;
		}
		if (counter) {
			counter.textContent = String(Math.round(shown));
		}
		if (shown < 100) {
			raf = requestAnimationFrame(tick);
		}
	};
	raf = requestAnimationFrame(tick);

	return {
		report(share: number) {
			target = Math.max(target, Math.min(99, Math.round(share * 99)));
		},
		async finish() {
			const elapsed = performance.now() - started;
			if (elapsed < MOTION.preloader.minMs) {
				await wait(MOTION.preloader.minMs - elapsed);
			}
			target = 100;
			await wait(320);
			cancelAnimationFrame(raf);
			if (counter) {
				counter.textContent = "100";
			}
			root?.classList.add("is-done");
			document.body.classList.remove("is-loading");
		},
	};
}

export function preloaderDeadline(): Promise<void> {
	return wait(MOTION.preloader.maxMs);
}
