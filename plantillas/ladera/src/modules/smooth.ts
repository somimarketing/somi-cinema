import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MOTION } from "../config";
import { prefersReducedMotion } from "../lib/dom";

let lenis: Lenis | null = null;

export function startSmoothScroll(): void {
	if (prefersReducedMotion()) {
		return;
	}
	lenis = new Lenis({ lerp: MOTION.smoothScroll.lerp, autoRaf: false });
	lenis.on("scroll", ScrollTrigger.update);
	gsap.ticker.add((time) => {
		lenis?.raf(time * 1000);
	});
	gsap.ticker.lagSmoothing(0);
}

export function scrollToTarget(target: HTMLElement): void {
	if (lenis) {
		lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - (1 - t) ** 4 });
		return;
	}
	target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function lockScroll(locked: boolean): void {
	if (lenis) {
		if (locked) {
			lenis.stop();
		} else {
			lenis.start();
		}
	}
	document.documentElement.style.overflow = locked ? "hidden" : "";
}
