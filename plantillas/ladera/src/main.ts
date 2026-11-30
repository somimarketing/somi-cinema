import "./styles.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION, SEQUENCE } from "./config";
import { one, prefersReducedMotion } from "./lib/dom";
import { setupCalculator } from "./modules/calculator";
import { setupForm } from "./modules/form";
import { prepareIntro, setupHero, sizeHero } from "./modules/hero";
import { setupAccordion, setupNav } from "./modules/nav";
import { createPreloader, preloaderDeadline } from "./modules/preloader";
import { setupBuild, setupParallax, setupReveal, setupTagline } from "./modules/scenes";
import { FrameSequence } from "./modules/sequence";
import { startSmoothScroll } from "./modules/smooth";
import { setupStats } from "./modules/stats";

gsap.registerPlugin(ScrollTrigger);

async function boot(): Promise<void> {
	document.documentElement.dataset.boot = "1";
	const desktop = window.matchMedia(MOTION.desktopQuery).matches;
	const reduced = prefersReducedMotion();
	const preloader = createPreloader();
	const hero = one<HTMLElement>("[data-hero]");
	const canvas = one<HTMLCanvasElement>("[data-sequence]");

	sizeHero(desktop);
	startSmoothScroll();

	const sequence =
		canvas && !reduced ? new FrameSequence(canvas, desktop ? SEQUENCE.desktop : SEQUENCE.mobile) : null;

	const playIntro = prepareIntro();
	setupHero(sequence);
	setupStats();
	setupTagline();
	setupParallax();
	setupBuild();
	setupCalculator();
	setupAccordion();
	setupNav();
	setupForm();

	const fonts = document.fonts.ready.then(() => preloader.report(0.15));
	const frames = sequence
		? sequence.loadCritical((share) => preloader.report(0.15 + share * 0.85)).then(() => {
				hero?.classList.add("has-sequence");
			})
		: Promise.resolve();

	await Promise.race([Promise.all([fonts, frames]), preloaderDeadline()]);
	await preloader.finish();
	ScrollTrigger.refresh();
	setupReveal();
	playIntro();

	if (sequence) {
		window.addEventListener("resize", () => sequence.resize());
		void sequence.loadRest().then(() => hero?.classList.add("has-sequence"));
	}
}

void boot();
