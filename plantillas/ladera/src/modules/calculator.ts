import { gsap } from "gsap";
import { CALCULATOR, MODELS, type Model } from "../config";
import { all, one, prefersReducedMotion } from "../lib/dom";
import { formatMoney, formatYears } from "../lib/format";
import { showPlan } from "./form";

type Result = { monthly: number; yearly: number; payback: number };

function compute(model: Model, rate: number, nights: number): Result {
	const monthly = rate * nights * (1 - CALCULATOR.operatingCostShare);
	const yearly = monthly * CALCULATOR.monthsPerYear;
	const payback = yearly > 0 ? model.price / yearly : Number.POSITIVE_INFINITY;
	return { monthly, yearly, payback };
}

function setFill(input: HTMLInputElement): void {
	const min = Number(input.min);
	const max = Number(input.max);
	const share = ((Number(input.value) - min) / (max - min)) * 100;
	input.style.setProperty("--fill", `${share}%`);
}

function modelImage(model: Model): string {
	return `img/${model.image}-1280.webp`;
}

export function setupCalculator(): void {
	const root = one<HTMLElement>("[data-calculator]");
	if (!root) {
		return;
	}
	const rateInput = one<HTMLInputElement>('[data-input="rate"]', root);
	const nightsInput = one<HTMLInputElement>('[data-input="nights"]', root);
	const out = (key: string): HTMLElement | null => one<HTMLElement>(`[data-out="${key}"]`, root);
	const tabs = all<HTMLButtonElement>("[data-model]", root);
	const panel = one<HTMLElement>("[data-model-panel]", root);
	const photo = one<HTMLImageElement>("[data-model-img]", root);
	const spec = (key: string): HTMLElement | null => one<HTMLElement>(`[data-spec="${key}"]`, root);
	const cta = one<HTMLAnchorElement>("[data-plan-cta]", root);
	if (!rateInput || !nightsInput) {
		return;
	}

	rateInput.min = String(CALCULATOR.rate.min);
	rateInput.max = String(CALCULATOR.rate.max);
	rateInput.step = String(CALCULATOR.rate.step);
	nightsInput.min = String(CALCULATOR.nights.min);
	nightsInput.max = String(CALCULATOR.nights.max);
	nightsInput.step = String(CALCULATOR.nights.step);

	let model: Model = MODELS[0];
	const shown = { monthly: 0 };

	const render = (): void => {
		const rate = Number(rateInput.value);
		const nights = Number(nightsInput.value);
		const result = compute(model, rate, nights);
		setFill(rateInput);
		setFill(nightsInput);
		const rateOut = out("rate");
		const nightsOut = out("nights");
		const monthlyOut = out("monthly");
		const yearlyOut = out("yearly");
		const paybackOut = out("payback");
		if (rateOut) rateOut.textContent = formatMoney(rate);
		if (nightsOut) nightsOut.textContent = String(nights);
		if (yearlyOut) yearlyOut.textContent = formatMoney(result.yearly);
		if (paybackOut) paybackOut.textContent = formatYears(result.payback);
		if (monthlyOut) {
			if (prefersReducedMotion()) {
				shown.monthly = result.monthly;
				monthlyOut.textContent = formatMoney(result.monthly);
			} else {
				gsap.to(shown, {
					monthly: result.monthly,
					duration: 0.5,
					ease: "power3.out",
					overwrite: true,
					onUpdate: () => {
						monthlyOut.textContent = formatMoney(shown.monthly);
					},
				});
			}
		}
	};

	const selectModel = (next: Model, focus: boolean): void => {
		model = next;
		for (const tab of tabs) {
			const selected = tab.dataset.model === next.id;
			tab.setAttribute("aria-selected", selected ? "true" : "false");
			tab.tabIndex = selected ? 0 : -1;
			if (selected) {
				panel?.setAttribute("aria-labelledby", tab.id);
				if (focus) tab.focus();
			}
		}
		const area = spec("area");
		const bedrooms = spec("bedrooms");
		const guests = spec("guests");
		const price = spec("price");
		if (area) area.textContent = `${next.area} m²`;
		if (bedrooms) bedrooms.textContent = String(next.bedrooms);
		if (guests) guests.textContent = String(next.guests);
		if (price) price.textContent = formatMoney(next.price);
		if (photo) {
			photo.classList.add("is-swapping");
			const swap = new Image();
			swap.src = modelImage(next);
			swap.onload = () => {
				photo.src = swap.src;
				photo.alt = next.alt;
				requestAnimationFrame(() => photo.classList.remove("is-swapping"));
			};
		}
		rateInput.value = String(next.nightlyRate);
		render();
	};

	tabs.forEach((tab, index) => {
		tab.addEventListener("click", () => {
			const next = MODELS.find((item) => item.id === tab.dataset.model);
			if (next) selectModel(next, false);
		});
		tab.addEventListener("keydown", (event) => {
			const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
			if (delta === 0) return;
			event.preventDefault();
			const next = MODELS[(index + delta + MODELS.length) % MODELS.length];
			if (next) selectModel(next, true);
		});
	});

	rateInput.addEventListener("input", render);
	nightsInput.addEventListener("input", render);

	cta?.addEventListener("click", () => {
		const rate = Number(rateInput.value);
		const nights = Number(nightsInput.value);
		const result = compute(model, rate, nights);
		showPlan(
			`Tu plan: ${model.name}, ${formatMoney(rate)} por noche, ${nights} noches al mes, ${formatMoney(result.monthly)} netos al mes.`,
			model.id,
		);
	});

	nightsInput.value = String(CALCULATOR.nights.initial);
	selectModel(model, false);
}
