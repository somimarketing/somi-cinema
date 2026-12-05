import { FORM } from "../config";
import { all, one, wait } from "../lib/dom";

type FieldName = "name" | "phone" | "place";

const MESSAGES: Record<FieldName, string> = {
	name: "Escribe tu nombre.",
	phone: "Escribe un WhatsApp de 10 dígitos.",
	place: "Elige dónde está tu terreno.",
};

const SUBMIT_DELAY_MS = 700;

// En la vista de Somi (SOMI_VISTA=1) el formulario no está conectado: el mensaje final no promete una respuesta.
const DEMO = import.meta.env.VITE_SOMI_VISTA === "1";

export function showPlan(summary: string, modelId: string): void {
	const plan = one<HTMLElement>("[data-plan]");
	const model = one<HTMLSelectElement>("#f-model");
	if (plan) {
		plan.textContent = summary;
		plan.hidden = false;
	}
	if (model) {
		model.value = modelId;
	}
}

function digits(value: string): string {
	return value.replace(/\D/g, "");
}

function check(field: FieldName, form: HTMLFormElement): boolean {
	const input = one<HTMLInputElement | HTMLSelectElement>(`[name="${field}"]`, form);
	const error = one<HTMLElement>(`[data-error="${field}"]`, form);
	if (!input) {
		return true;
	}
	const value = input.value.trim();
	let valid = value.length > 0;
	if (field === "name") {
		valid = value.length >= FORM.minNameLength;
	}
	if (field === "phone") {
		valid = digits(value).length === FORM.phoneDigits;
	}
	input.setAttribute("aria-invalid", valid ? "false" : "true");
	if (error) {
		error.textContent = valid ? "" : MESSAGES[field];
	}
	return valid;
}

export function setupForm(): void {
	const form = one<HTMLFormElement>("[data-form]");
	if (!form) {
		return;
	}
	const fields: FieldName[] = ["name", "phone", "place"];
	const submit = one<HTMLButtonElement>("[data-submit]", form);
	const done = one<HTMLElement>("[data-done]", form);
	const doneText = one<HTMLElement>("[data-done-text]", form);

	for (const field of fields) {
		const input = one<HTMLInputElement | HTMLSelectElement>(`[name="${field}"]`, form);
		input?.addEventListener("blur", () => {
			if (input.value.trim().length > 0) {
				check(field, form);
			}
		});
		input?.addEventListener("input", () => {
			if (input.getAttribute("aria-invalid") === "true") {
				check(field, form);
			}
		});
	}

	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		const results = fields.map((field) => check(field, form));
		if (results.includes(false)) {
			const firstInvalid = all<HTMLElement>('[aria-invalid="true"]', form)[0];
			firstInvalid?.focus();
			return;
		}
		submit?.setAttribute("aria-busy", "true");
		await wait(SUBMIT_DELAY_MS);
		submit?.removeAttribute("aria-busy");
		const name = one<HTMLInputElement>('[name="name"]', form)?.value.trim().split(/\s+/)[0] ?? "";
		if (doneText) {
			doneText.textContent = DEMO
				? `Listo, ${name}. Esta es una vista de muestra: el formulario no envía tus datos a nadie.`
				: `Listo, ${name}. Te escribimos por WhatsApp en menos de 24 horas hábiles para elegir fecha.`;
		}
		if (done) {
			done.hidden = false;
			done.focus();
		}
	});
}
