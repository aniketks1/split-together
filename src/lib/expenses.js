import { splitShares } from "./splits.js";
const currency = new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	minimumFractionDigits: 2,
});
export function money(value) {
	if (!Number.isSafeInteger(value)) return "—";
	const paise = BigInt(Math.abs(value));
	const formatted = currency
		.formatToParts(paise / 100n)
		.map((part) =>
			part.type === "fraction"
				? String(paise % 100n).padStart(2, "0")
				: part.value,
		)
		.join("");
	return value < 0 ? `-${formatted}` : formatted;
}
export function parseAmount(raw) {
	const text = String(raw).trim();
	if (!/^\d+(\.\d{1,2})?$/.test(text))
		throw new Error(
			"Enter a positive amount with at most 2 decimal places.",
		);
	const [rupees, paise = ""] = text.split(".");
	const amount = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
	if (!Number.isSafeInteger(amount) || amount <= 0)
		throw new Error("Enter a positive amount within the supported range.");
	return amount;
}
export function addExpense(group, input) {
	if (group.members.length < 2)
		throw new Error("Add at least two members first.");
	const title = input.title.trim();
	if (!title) throw new Error("Give this expense a title.");
	const amount = parseAmount(input.amount);
	if (
		!Number.isSafeInteger(
			[...group.expenses, ...(group.payments || [])].reduce(
				(sum, e) => sum + e.amount,
				amount,
			),
		)
	)
		throw new Error("The group total exceeds the supported amount.");
	const ids = new Set(group.members.map((m) => m.id));
	if (!ids.has(input.payer)) throw new Error("Choose who paid.");
	const selected = input.participants;
	if (
		!selected.length ||
		new Set(selected).size !== selected.length ||
		selected.some((id) => !ids.has(id))
	)
		throw new Error("Choose at least one valid member to split with.");
	const participants = group.members.filter((m) => selected.includes(m.id));
	const splitMode = input.splitMode || "equal";
	const shares = splitShares(
		amount,
		participants,
		splitMode,
		input.allocations,
	);
	return {
		...group,
		expenses: [
			{
				id: crypto.randomUUID(),
				title,
				amount,
				payer: input.payer,
				shares,
				splitMode,
			},
			...group.expenses,
		],
	};
}
export function deleteExpense(group, id) {
	return { ...group, expenses: group.expenses.filter((e) => e.id !== id) };
}
