import { gsap } from "gsap";
import { MOTION } from "../config";
import { all, one, prefersReducedMotion } from "../lib/dom";
import type { FrameSequence } from "./sequence";
import { splitChars, tintChars } from "./split";

export function sizeHero(desktop: boolean): void {
	const vh = desktop ? MOTION.hero.desktopScrollVh : MOTION.hero.mobileScrollVh;
	document.documentElement.style.setProperty("--hero-h", `${vh}svh`);
}

export function prepareIntro(): () => void {
	const title = one<HTMLElement>("[data-split]");
	const intro = all<HTMLElement>("[data-intro]");
	if (!title || prefersReducedMotion()) {
		return () => undefined;
	}
	const chars = splitChars(title);
	gsap.set(chars, { yPercent: 60, opacity: 0, filter: "blur(10px)" });
	gsap.set(intro, { y: 32, opacity: 0, filter: "blur(8px)" });
	window.addEventListener("resize", () => tintChars(title, chars));
	void document.fonts.ready.then(() => tintChars(title, chars));
	return () => {
		gsap.to(chars, {
			yPercent: 0,
			opacity: 1,
			filter: "blur(0px)",
			duration: MOTION.hero.introDurationS,
			ease: "expo.out",
			stagger: MOTION.hero.introStaggerS,
		});
		gsap.to(intro, {
			y: 0,
			opacity: 1,
			filter: "blur(0px)",
			duration: MOTION.hero.introDurationS,
			ease: "expo.out",
			stagger: 0.12,
			delay: 0.35,
		});
	};
}

export function setupHero(sequence: FrameSequence | null): void {
	const hero = one<HTMLElement>("[data-hero]");
	if (!hero || prefersReducedMotion()) {
		return;
	}
	const phaseOne = one<HTMLElement>("[data-phase-one]", hero);
	const phaseTwo = one<HTMLElement>("[data-phase-two]", hero);
	const shade = one<HTMLElement>("[data-hero-shade]", hero);
	const cue = one<HTMLElement>("[data-cue]", hero);
	const day = one<HTMLElement>(".hero__day", hero);

	gsap.set(phaseTwo, { autoAlpha: 0, y: 48 });

	const frame = { progress: 0 };
	const timeline = gsap.timeline({
		defaults: { ease: "none" },
		scrollTrigger: {
			trigger: hero,
			start: "top top",
			end: "bottom bottom",
			scrub: true,
		},
	});

	timeline.to(
		frame,
		{
			progress: 1,
			duration: 0.86,
			onUpdate: () => sequence?.render(frame.progress),
		},
		0,
	);
	if (!sequence && day) {
		timeline.to(day, { opacity: 1, duration: 0.3 }, 0.4);
	}
	timeline.to(cue, { autoAlpha: 0, duration: 0.04 }, 0);
	timeline.to(
		phaseOne,
		{ autoAlpha: 0, y: -64, filter: "blur(10px)", duration: 0.16, ease: "power2.in" },
		0.1,
	);
	const desktop = window.matchMedia(MOTION.desktopQuery).matches;
	timeline.to(shade, { opacity: desktop ? 0.2 : 1, duration: 0.25 }, 0.55);
	timeline.to(phaseTwo, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.74);
	timeline.to({}, { duration: 0.08 }, 0.92);
}
