import test from "node:test";
import assert from "node:assert/strict";
import { addExpense, deleteExpense } from "../src/lib/expenses.js";
import { getBalances, settle } from "../src/lib/balances.js";
import { markSettled, undoPayment } from "../src/lib/payments.js";
import { removeMember } from "../src/lib/group.js";
import { loadGroup, saveGroup } from "../src/lib/storage.js";
const group = () =>
	addExpense(
		{ members: ["a", "b"].map((id) => ({ id, name: id })), expenses: [] },
		{ title: "Dinner", amount: "100", payer: "a", participants: ["a", "b"] },
	);

test("recording payment clears balances without changing expense totals; undo restores debt", () => {
	const original = group(),
		payment = settle(getBalances(original))[0];
	const paid = markSettled(original, payment);
	assert.deepEqual(
		getBalances(paid).map((b) => b.net),
		[0, 0],
	);
	assert.equal(getBalances(paid)[0].paid, 10000);
	assert.equal(paid.expenses.length, 1);
	assert.deepEqual(settle(getBalances(paid)), []);
	assert.throws(() => markSettled(paid, payment), /changed|settled/i);
	assert.deepEqual(
		getBalances(undoPayment(paid, paid.payments[0].id)).map((b) => b.net),
		[5000, -5000],
	);
});
test("payments survive reload and expense deletion preserves money already transferred", () => {
	const original = group();
	const paid = markSettled(original, settle(getBalances(original))[0]);
	const store = {
		getItem() {
			return this.value;
		},
		setItem(key, value) {
			this.value = value;
		},
	};
	saveGroup(store, paid);
	assert.deepEqual(loadGroup(store).group, paid);
	const deleted = deleteExpense(paid, paid.expenses[0].id);
	assert.deepEqual(
		getBalances(deleted).map((b) => b.net),
		[-5000, 5000],
	);
	assert.throws(() => removeMember(deleted, "b"), /payment/i);
	saveGroup(store, deleted);
	assert.equal(loadGroup(store).error, "");
});
test("malformed stored payments are rejected", () => {
	for (const payment of [
		{ id: "p", from: "b", to: "a", amount: -1 },
		{ id: "p", from: "x", to: "a", amount: 100 },
		{ id: "p", from: "a", to: "a", amount: 100 },
	]) {
		assert.ok(
			loadGroup({
				getItem: () =>
					JSON.stringify({ version: 1, ...group(), payments: [payment] }),
			}).error,
		);
	}
});
