const GRADIENT_FROM = [255, 255, 255] as const;
const GRADIENT_TO = [155, 155, 155] as const;

export function splitChars(element: HTMLElement): HTMLElement[] {
	const chars: HTMLElement[] = [];
	const label = element.textContent?.replace(/\s+/g, " ").trim() ?? "";
	const nodes = Array.from(element.childNodes);
	element.textContent = "";
	element.setAttribute("aria-label", label);
	for (const node of nodes) {
		if (node.nodeType !== Node.TEXT_NODE) {
			element.append(node);
			continue;
		}
		const parts = (node.textContent ?? "").split(/(\s+)/);
		for (const part of parts) {
			if (part.length === 0) {
				continue;
			}
			if (/^\s+$/.test(part)) {
				element.append(document.createTextNode(" "));
				continue;
			}
			const word = document.createElement("span");
			word.style.display = "inline-block";
			word.style.whiteSpace = "nowrap";
			word.setAttribute("aria-hidden", "true");
			for (const letter of part) {
				const span = document.createElement("span");
				span.className = "split-char";
				span.textContent = letter;
				word.append(span);
				chars.push(span);
			}
			element.append(word);
		}
	}
	element.classList.remove("grad");
	tintChars(element, chars);
	return chars;
}

export function tintChars(element: HTMLElement, chars: HTMLElement[]): void {
	const box = element.getBoundingClientRect();
	if (box.width === 0) {
		return;
	}
	for (const char of chars) {
		const rect = char.getBoundingClientRect();
		const t = Math.min(1, Math.max(0, (rect.left + rect.width / 2 - box.left) / box.width));
		const channel = (i: 0 | 1 | 2): number =>
			Math.round(GRADIENT_FROM[i] + (GRADIENT_TO[i] - GRADIENT_FROM[i]) * t);
		char.style.color = `rgb(${channel(0)} ${channel(1)} ${channel(2)})`;
	}
}

export function splitWords(element: HTMLElement, className: string): HTMLElement[] {
	const words = (element.textContent ?? "").trim().split(/\s+/);
	element.textContent = "";
	return words.map((word, index) => {
		const span = document.createElement("span");
		span.className = className;
		span.textContent = word;
		element.append(span);
		if (index < words.length - 1) {
			element.append(document.createTextNode(" "));
		}
		return span;
	});
}
