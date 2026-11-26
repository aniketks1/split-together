import test from "node:test";
import assert from "node:assert/strict";
import { addMember, removeMember } from "../src/lib/group.js";
const group = { members: [{ id: "a", name: "Rahul" }], expenses: [] };
test("member names are trimmed, required and unique ignoring case", () => {
	assert.throws(() => addMember(group, "   "), /name/i);
	assert.throws(() => addMember(group, " rahul "), /already/i);
	assert.equal(addMember(group, " Priya ").members[1].name, "Priya");
});
test("a group cannot exceed ten members", () => {
	const full = {
		...group,
		members: Array.from({ length: 10 }, (_, i) => ({
			id: String(i),
			name: String(i),
		})),
	};
	assert.throws(() => addMember(full, "Eleven"), /10/);
});
test("payers and participants cannot be removed until expenses are deleted", () => {
	assert.equal(removeMember(group, "a").members.length, 0);
	assert.throws(
		() =>
			removeMember(
				{ ...group, expenses: [{ payer: "a", shares: { b: 100 } }] },
				"a",
			),
		/expense/i,
	);
	assert.throws(
		() =>
			removeMember(
				{ ...group, expenses: [{ payer: "b", shares: { a: 100 } }] },
				"a",
			),
		/expense/i,
	);
});

test("removing an unused member cannot leave an active ledger below two people", () => {
	const active = {
		members: [
			{ id: "a", name: "A" },
			{ id: "b", name: "B" },
		],
		expenses: [{ payer: "a", shares: { a: 100 } }],
	};
	assert.throws(() => removeMember(active, "b"), /two/i);
});
