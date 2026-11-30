const money = new Intl.NumberFormat("es-MX", {
	style: "currency",
	currency: "MXN",
	maximumFractionDigits: 0,
	minimumFractionDigits: 0,
});

const plain = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

export function formatMoney(value: number): string {
	return money.format(Math.round(value)).replace("MX$", "$");
}

export function formatNumber(value: number, decimals: number): string {
	return new Intl.NumberFormat("es-MX", {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	}).format(value);
}

export function formatInteger(value: number): string {
	return plain.format(Math.round(value));
}

export function formatYears(value: number): string {
	if (!Number.isFinite(value)) {
		return "Más de 30 años";
	}
	return `${formatNumber(value, 1)} años`;
}
