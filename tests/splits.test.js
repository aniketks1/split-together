import test from "node:test";
import assert from "node:assert/strict";
import { addExpense } from "../src/lib/expenses.js";

const group = {
	members: ["a", "b", "c"].map((id) => ({ id, name: id })),
	expenses: [],
};
const input = {
	title: "Dinner",
	amount: "100.01",
	payer: "a",
	participants: ["a", "b", "c"],
};
test("exact shares must add up, with zero shares allowed", () => {
	const result = addExpense(group, {
		...input,
		splitMode: "exact",
		allocations: { a: "60", b: "40.01", c: "0" },
	});
	assert.deepEqual(result.expenses[0].shares, { a: 6000, b: 4001, c: 0 });
	for (const allocations of [
		{ a: "60", b: "40", c: "0" },
		{ a: "", b: "100.01", c: "0" },
		{ a: "-1", b: "101.01", c: "0" },
		{ a: "0.001", b: "100", c: "0" },
	]) {
		assert.throws(() =>
			addExpense(group, { ...input, splitMode: "exact", allocations }),
		);
	}
});
test("percentages total 100 and allocate remainder paise fairly", () => {
	const result = addExpense(group, {
		...input,
		splitMode: "percentage",
		allocations: { a: "33.33", b: "33.33", c: "33.34" },
	});
	assert.deepEqual(result.expenses[0].shares, { a: 3333, b: 3333, c: 3335 });
	assert.throws(
		() =>
			addExpense(group, {
				...input,
				splitMode: "percentage",
				allocations: { a: "33.33", b: "33.33", c: "33.33" },
			}),
		/100/,
	);
	const penny = addExpense(group, {
		...input,
		amount: "0.01",
		splitMode: "percentage",
		allocations: { a: "50", b: "50", c: "0" },
	});
	assert.deepEqual(penny.expenses[0].shares, { a: 1, b: 0, c: 0 });
});
test("percentage arithmetic preserves precision at supported maximum", () => {
	const result = addExpense(group, {
		...input,
		amount: "90071992547409.91",
		splitMode: "percentage",
		allocations: { a: "50", b: "50", c: "0" },
	});
	assert.deepEqual(result.expenses[0].shares, {
		a: 4503599627370496,
		b: 4503599627370495,
		c: 0,
	});
});
