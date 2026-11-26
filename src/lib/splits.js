function decimalUnits(raw) {
	const text = String(raw ?? "").trim();
	if (!/^\d+(\.\d{1,2})?$/.test(text))
		throw new Error(
			"Enter a nonnegative value with at most 2 decimal places for each selected person.",
		);
	const [whole, fraction = ""] = text.split(".");
	return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}

export function splitShares(
	amount,
	participants,
	mode = "equal",
	allocations = {},
) {
	if (mode === "equal") {
		const base = Math.floor(amount / participants.length);
		return Object.fromEntries(
			participants.map((m, i) => [
				m.id,
				base + (i < amount % participants.length ? 1 : 0),
			]),
		);
	}
	if (!["exact", "percentage"].includes(mode))
		throw new Error("Choose a valid split method.");
	const values = participants.map((m) => decimalUnits(allocations[m.id]));
	const total = values.reduce((sum, value) => sum + value, 0n);
	if (mode === "exact") {
		if (total !== BigInt(amount))
			throw new Error(
				"Individual amounts must add up to the expense total.",
			);
		return Object.fromEntries(
			participants.map((m, i) => [m.id, Number(values[i])]),
		);
	}
	if (total !== 10000n) throw new Error("Percentages must add up to 100%.");
	const weighted = values.map((value) => BigInt(amount) * value);
	const shares = weighted.map((value) => value / 10000n);
	const remaining = Number(
		BigInt(amount) - shares.reduce((sum, value) => sum + value, 0n),
	);
	// Largest remainders receive the spare paise; group order breaks ties.
	const order = weighted
		.map((value, i) => ({ i, remainder: Number(value % 10000n) }))
		.sort((a, b) => b.remainder - a.remainder || a.i - b.i);
	for (let i = 0; i < remaining; i++) shares[order[i].i]++;
	return Object.fromEntries(
		participants.map((m, i) => [m.id, Number(shares[i])]),
	);
}
