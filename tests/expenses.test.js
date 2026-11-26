import test from "node:test";
import assert from "node:assert/strict";
import { parseAmount, addExpense, deleteExpense } from "../src/lib/expenses.js";
const group = {
	members: ["a", "b", "c"].map((id) => ({ id, name: id })),
	expenses: [],
};
const input = {
	title: "Dinner",
	amount: "100",
	payer: "a",
	participants: ["a", "b", "c"],
};
test("amounts are positive decimal rupees with at most two places", () => {
	assert.equal(parseAmount("1.01"), 101);
	for (const value of [
		"0",
		"-1",
		"1.001",
		"NaN",
		"1e3",
		"",
		"Infinity",
		"9007199254740991",
	])
		assert.throws(() => parseAmount(value));
});
test("splits preserve every paise and expenses are newest first", () => {
	const first = addExpense(group, input);
	assert.deepEqual(Object.values(first.expenses[0].shares), [3334, 3333, 3333]);
	const second = addExpense(first, { ...input, title: "Cab" });
	assert.equal(second.expenses[0].title, "Cab");
	assert.equal(
		deleteExpense(second, second.expenses[0].id).expenses[0].title,
		"Dinner",
	);
});
test("invalid expenses cannot enter the ledger", () => {
	for (const change of [
		{ title: " " },
		{ payer: "missing" },
		{ participants: [] },
		{ participants: ["missing"] },
		{ participants: ["a", "a"] },
	])
		assert.throws(() => addExpense(group, { ...input, ...change }));
	assert.throws(
		() =>
			addExpense(
				{ ...group, members: [group.members[0]] },
				{ ...input, participants: ["a"] },
			),
		/two/i,
	);
});

test("formatting preserves paise for every supported integer amount", async () => {
	const { money } = await import("../src/lib/expenses.js");
	assert.ok(money(9007199254740991).endsWith(".91"));
	assert.ok(money(7036874417766401).endsWith(".01"));
});
