const SECOND_MS = 1000;

export const EASE = {
	fluid: "cubic-bezier(0.32, 0.72, 0, 1)",
	gsapFluid: "expo.out",
} as const;

export const MOTION = {
	preloader: {
		minMs: 0.9 * SECOND_MS,
		maxMs: 2.2 * SECOND_MS,
		exitS: 1.1,
	},
	hero: {
		desktopScrollVh: 320,
		mobileScrollVh: 240,
		introStaggerS: 0.028,
		introDurationS: 1.2,
	},
	stats: {
		scrollVhPerStep: 110,
		countDurationS: 1.1,
	},
	exploded: {
		scrollVh: 260,
	},
	reveal: {
		durationMs: 0.9 * SECOND_MS,
		rootMargin: "0px 0px -12% 0px",
	},
	tagline: {
		mutedOpacity: 0.28,
	},
	smoothScroll: {
		lerp: 0.085,
	},
	desktopQuery: "(min-width: 900px)",
	reducedMotionQuery: "(prefers-reduced-motion: reduce)",
} as const;

export const SEQUENCE = {
	desktop: { dir: "frames/desktop", count: 121, width: 1600, height: 890 },
	mobile: { dir: "frames/mobile", count: 61, width: 1280, height: 712 },
	extension: "webp",
	criticalFrames: 12,
	parallelLoads: 6,
	focusX: { start: 0.5, end: 0.6 },
} as const;

export const STATS = [
	{
		id: "tarifa",
		prefix: "$",
		value: 2380, // [DATO] ejemplo
		suffix: "",
		decimals: 0,
		unit: "MXN por noche",
		caption:
			"Tarifa promedio por noche de una casa Refugio en Mazamitla y Tapalpa durante 2025.",
		image: "deck",
		alt: "Casa Refugio negra al anochecer con terraza de madera y tina de cedro",
	},
	{
		id: "ocupacion",
		prefix: "",
		value: 64.3, // [DATO] ejemplo
		suffix: "%",
		decimals: 1,
		unit: "ocupación anual",
		caption:
			"Noches rentadas sobre noches disponibles en las casas que administramos en 2025.",
		image: "lake",
		alt: "Casa Lago de dos volúmenes junto a un lago con muelle de madera al amanecer",
	},
	{
		id: "ingreso",
		prefix: "$",
		value: 46170, // [DATO] ejemplo
		suffix: "",
		decimals: 0,
		unit: "MXN al mes",
		caption:
			"Ingreso bruto mensual promedio por casa, antes de comisiones, limpieza y mantenimiento.",
		image: "slope",
		alt: "Casa Mirador de dos niveles en voladizo sobre una ladera con pinos al atardecer",
	},
] as const;

export const MODELS = [
	{
		id: "refugio",
		name: "Refugio",
		area: 38,
		bedrooms: 1,
		guests: 4,
		price: 1046000, // [DATO] ejemplo
		nightlyRate: 2380, // [DATO] ejemplo
		image: "day",
		alt: "Casa Refugio negra en un prado con neblina sobre el bosque",
	},
	{
		id: "mirador",
		name: "Mirador",
		area: 56,
		bedrooms: 2,
		guests: 6,
		price: 1487000, // [DATO] ejemplo
		nightlyRate: 3240, // [DATO] ejemplo
		image: "slope",
		alt: "Casa Mirador de dos niveles sobre una ladera con pinos",
	},
	{
		id: "lago",
		name: "Lago",
		area: 72,
		bedrooms: 3,
		guests: 8,
		price: 1912000, // [DATO] ejemplo
		nightlyRate: 4150, // [DATO] ejemplo
		image: "lake",
		alt: "Casa Lago de dos volúmenes junto a un lago al amanecer",
	},
] as const;

export const CALCULATOR = {
	operatingCostShare: 0.3, // [DATO] ejemplo
	nights: { min: 6, max: 26, step: 1, initial: 16 },
	rate: { min: 1200, max: 6800, step: 10 },
	monthsPerYear: 12,
} as const;

export const FORM = {
	phoneDigits: 10,
	minNameLength: 2,
} as const;

export type Model = (typeof MODELS)[number];
export type Stat = (typeof STATS)[number];
