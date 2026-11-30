import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION } from "../config";
import { all, one, prefersReducedMotion } from "../lib/dom";
import { splitWords } from "./split";

export function setupTagline(): void {
	const text = one<HTMLElement>("[data-tagline]");
	if (!text) {
		return;
	}
	text.style.setProperty("--tag-muted", String(MOTION.tagline.mutedOpacity));
	const words = splitWords(text, "tagline__word");
	if (prefersReducedMotion()) {
		for (const word of words) {
			word.classList.add("is-lit");
		}
		return;
	}
	ScrollTrigger.create({
		trigger: text,
		start: "top 78%",
		end: "bottom 42%",
		onUpdate: (self) => {
			const lit = Math.round(self.progress * words.length);
			words.forEach((word, index) => {
				word.classList.toggle("is-lit", index < lit);
			});
		},
	});
}

export function setupParallax(): void {
	if (prefersReducedMotion()) {
		return;
	}
	for (const media of all<HTMLElement>("[data-parallax]")) {
		const image = one<HTMLElement>("img", media);
		if (!image) {
			continue;
		}
		gsap.fromTo(
			image,
			{ yPercent: -8 },
			{
				yPercent: 0,
				ease: "none",
				scrollTrigger: {
					trigger: media.parentElement ?? media,
					start: "top bottom",
					end: "bottom top",
					scrub: true,
				},
			},
		);
	}
}

export function setupBuild(): void {
	const section = one<HTMLElement>("[data-build]");
	if (!section || prefersReducedMotion()) {
		return;
	}
	const figure = one<HTMLElement>("[data-build-figure] img", section);
	const callouts = all<HTMLElement>("[data-callout]", section);
	const steps = all<HTMLElement>("[data-step]", section);
	const media = gsap.matchMedia();

	media.add(MOTION.desktopQuery, () => {
		section.style.setProperty("--build-h", `${MOTION.exploded.scrollVh}svh`);
		gsap.set(callouts, { autoAlpha: 0, x: -16 });
		const timeline = gsap.timeline({
			defaults: { ease: "none" },
			scrollTrigger: {
				trigger: section,
				start: "top top",
				end: "bottom bottom",
				scrub: true,
				onUpdate: (self) => {
					const active = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
					steps.forEach((step, index) => {
						step.style.opacity = index === active ? "1" : "0.36";
					});
				},
			},
		});
		if (figure) {
			timeline.fromTo(figure, { scale: 0.84, y: 48 }, { scale: 1, y: 0, duration: 1 }, 0);
		}
		callouts.forEach((callout, index) => {
			timeline.to(callout, { autoAlpha: 1, x: 0, duration: 0.1, ease: "power2.out" }, 0.12 + index * 0.18);
		});
		return () => {
			section.style.removeProperty("--build-h");
			gsap.set(callouts, { clearProps: "all" });
			for (const step of steps) {
				step.style.opacity = "";
			}
		};
	});
}

export function setupReveal(): void {
	const items = all<HTMLElement>("[data-reveal]");
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-in");
					observer.unobserve(entry.target);
				}
			}
		},
		{ rootMargin: MOTION.reveal.rootMargin, threshold: 0.12 },
	);
	for (const item of items) {
		const siblings = item.parentElement
			? Array.from(item.parentElement.children).filter((child) => child.hasAttribute("data-reveal"))
			: [];
		const index = Math.max(0, siblings.indexOf(item));
		item.style.transitionDelay = `${Math.min(index, 6) * 80}ms`;
		observer.observe(item);
	}
}
