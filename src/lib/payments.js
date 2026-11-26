import { getBalances, settle } from "./balances.js";

export function markSettled(group, payment) {
	const current = settle(getBalances(group)).find(
		(p) =>
			p.from === payment.from &&
			p.to === payment.to &&
			p.amount === payment.amount,
	);
	if (!current)
		throw new Error(
			"This payment has changed or is already settled. Check the current suggestions.",
		);
	const total = [...group.expenses, ...(group.payments || [])].reduce(
		(sum, entry) => sum + BigInt(entry.amount),
		BigInt(current.amount),
	);
	if (total > BigInt(Number.MAX_SAFE_INTEGER))
		throw new Error("This payment exceeds the supported ledger total.");
	return {
		...group,
		payments: [
			{ ...current, id: crypto.randomUUID() },
			...(group.payments || []),
		],
	};
}

export function undoPayment(group, id) {
	return {
		...group,
		payments: (group.payments || []).filter((p) => p.id !== id),
	};
}
