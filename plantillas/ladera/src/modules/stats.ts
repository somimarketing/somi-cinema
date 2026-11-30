import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION } from "../config";
import { formatNumber } from "../lib/format";
import { all, one, prefersReducedMotion } from "../lib/dom";

type Counter = {
	element: HTMLElement;
	value: number;
	decimals: number;
	prefix: string;
	suffix: string;
};

function readCounter(element: HTMLElement): Counter {
	return {
		element,
		value: Number(element.dataset.value ?? "0"),
		decimals: Number(element.dataset.decimals ?? "0"),
		prefix: element.dataset.prefix ?? "",
		suffix: element.dataset.suffix ?? "",
	};
}

function paint(counter: Counter, value: number): void {
	counter.element.textContent = `${counter.prefix}${formatNumber(value, counter.decimals)}${counter.suffix}`;
}

export function setupStats(): void {
	const section = one<HTMLElement>("[data-stats]");
	if (!section) {
		return;
	}
	const images = all<HTMLElement>("[data-stat-img]", section);
	const items = all<HTMLElement>("[data-stat]", section);
	const counters = all<HTMLElement>("[data-stat-value]", section).map(readCounter);
	const label = one<HTMLElement>("[data-stats-index]", section);
	const steps = items.length;

	for (const counter of counters) {
		paint(counter, counter.value);
	}
	if (prefersReducedMotion()) {
		return;
	}
	const totalVh = MOTION.stats.scrollVhPerStep * steps + 30;
	section.style.setProperty("--stats-h", `${totalVh}svh`);

	const first = counters[0];
	if (first) {
		const state = { value: 0 };
		paint(first, 0);
		ScrollTrigger.create({
			trigger: section,
			start: "top 55%",
			once: true,
			onEnter: () => {
				gsap.to(state, {
					value: first.value,
					duration: MOTION.stats.countDurationS,
					ease: "power2.out",
					onUpdate: () => paint(first, state.value),
				});
			},
		});
	}

	gsap.set(items.slice(1), { autoAlpha: 0 });

	const timeline = gsap.timeline({
		defaults: { ease: "none" },
		scrollTrigger: {
			trigger: section,
			start: "top top",
			end: "bottom bottom",
			scrub: true,
			onUpdate: (self) => {
				const active = Math.min(steps - 1, Math.floor(self.progress * steps * 0.999 + 0.15));
				if (label) {
					label.textContent = String(active + 1).padStart(2, "0");
				}
			},
		},
	});

	for (let i = 1; i < steps; i += 1) {
		const at = i - 1 + 0.35;
		const previous = items[i - 1];
		const current = items[i];
		const image = images[i];
		const counter = counters[i];
		const state = { value: 0 };
		if (previous) {
			timeline.to(
				previous,
				{ x: () => -window.innerWidth * 0.5, autoAlpha: 0, duration: 0.45, ease: "power2.in" },
				at,
			);
		}
		if (image) {
			timeline.fromTo(
				image,
				{ clipPath: "inset(100% 0% 0% 0%)" },
				{ clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" },
				at,
			);
		}
		if (current) {
			timeline.fromTo(
				current,
				{ x: () => window.innerWidth * 0.4, autoAlpha: 0 },
				{ x: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" },
				at + 0.2,
			);
		}
		if (counter) {
			timeline.fromTo(
				state,
				{ value: 0 },
				{
					value: counter.value,
					duration: 0.55,
					ease: "power2.out",
					onUpdate: () => paint(counter, state.value),
				},
				at + 0.2,
			);
		}
	}
	timeline.to({}, { duration: 0.4 });
}
