import test from "node:test";
import assert from "node:assert/strict";
import { addExpense } from "../src/lib/expenses.js";
import { getBalances, settle } from "../src/lib/balances.js";
test("SRS sample produces exact balances and two payments", () => {
	let group = {
		members: ["Rahul", "Priya", "Aman"].map((name) => ({ id: name, name })),
		expenses: [],
	};
	for (const [title, amount, payer, participants] of [
		["Dinner", "900", "Rahul", ["Rahul", "Priya", "Aman"]],
		["Cab", "300", "Priya", ["Priya", "Aman"]],
		["Snacks", "150", "Aman", ["Rahul", "Priya", "Aman"]],
	])
		group = addExpense(group, { title, amount, payer, participants });
	const balances = getBalances(group);
	assert.deepEqual(
		balances.map((b) => [b.paid, b.share, b.net]),
		[
			[90000, 35000, 55000],
			[30000, 50000, -20000],
			[15000, 50000, -35000],
		],
	);
	assert.deepEqual(
		settle(balances)
			.map((p) => [p.from, p.to, p.amount])
			.sort(),
		[
			["Aman", "Rahul", 35000],
			["Priya", "Rahul", 20000],
		],
	);
});
test("exact solver beats greedy and clears every balance", () => {
	const balances = [-6, -4, -4, 8, 6].map((net, id) => ({
		id: String(id),
		net,
	}));
	const payments = settle(balances);
	assert.equal(payments.length, 3);
	const remaining = Object.fromEntries(balances.map((b) => [b.id, b.net]));
	for (const p of payments) {
		remaining[p.from] += p.amount;
		remaining[p.to] -= p.amount;
		assert.ok(p.amount > 0);
	}
	assert.ok(Object.values(remaining).every((n) => n === 0));
});
test("zero balances produce no payments and penny splits reconcile", () => {
	assert.deepEqual(settle([{ id: "a", net: 0 }]), []);
	const group = addExpense(
		{ members: ["a", "b", "c"].map((id) => ({ id, name: id })), expenses: [] },
		{
			title: "Penny",
			amount: "0.01",
			payer: "c",
			participants: ["a", "b", "c"],
		},
	);
	assert.equal(
		getBalances(group).reduce((sum, b) => sum + b.net, 0),
		0,
	);
});
