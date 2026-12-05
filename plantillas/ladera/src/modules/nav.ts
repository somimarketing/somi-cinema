import { all, one } from "../lib/dom";
import { lockScroll, scrollToTarget } from "./smooth";

export function setupNav(): void {
	const burger = one<HTMLButtonElement>("[data-burger]");
	const menu = one<HTMLElement>("[data-menu]");

	const setMenu = (open: boolean): void => {
		if (!burger || !menu) return;
		burger.setAttribute("aria-expanded", open ? "true" : "false");
		burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
		menu.classList.toggle("is-open", open);
		menu.setAttribute("aria-hidden", open ? "false" : "true");
		lockScroll(open);
		if (open) {
			one<HTMLElement>("a", menu)?.focus();
		}
	};

	burger?.addEventListener("click", () => {
		setMenu(burger.getAttribute("aria-expanded") !== "true");
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && menu?.classList.contains("is-open")) {
			setMenu(false);
			burger?.focus();
		}
	});

	for (const link of all<HTMLAnchorElement>('a[href^="#"]')) {
		link.addEventListener("click", (event) => {
			const id = link.getAttribute("href")?.slice(1) ?? "";
			const target = id ? document.getElementById(id) : null;
			if (!target) return;
			event.preventDefault();
			if (menu?.classList.contains("is-open")) {
				setMenu(false);
			}
			scrollToTarget(target);
		});
	}
}

export function setupAccordion(): void {
	const items = all<HTMLElement>(".why__item");
	const setOpen = (item: HTMLElement, open: boolean): void => {
		item.classList.toggle("is-open", open);
		one<HTMLButtonElement>("button", item)?.setAttribute("aria-expanded", open ? "true" : "false");
	};
	for (const item of items) {
		one<HTMLButtonElement>("button", item)?.addEventListener("click", () => {
			const open = !item.classList.contains("is-open");
			for (const other of items) {
				setOpen(other, false);
			}
			setOpen(item, open);
		});
	}
	const first = items[0];
	if (first) setOpen(first, true);
}
