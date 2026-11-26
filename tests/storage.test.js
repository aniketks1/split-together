import test from "node:test";
import assert from "node:assert/strict";
import { loadGroup, saveGroup } from "../src/lib/storage.js";
const empty = { members: [], expenses: [] };
test("group survives storage round trip", () => {
	const store = {
		value: null,
		getItem() {
			return this.value;
		},
		setItem(key, value) {
			this.value = value;
		},
	};
	const group = { members: [{ id: "a", name: "Rahul" }], expenses: [] };
	assert.equal(saveGroup(store, group), "");
	assert.deepEqual(loadGroup(store).group, group);
});
test("missing storage is empty and corrupt storage reports a recoverable problem", () => {
	assert.deepEqual(loadGroup({ getItem: () => null }).group, empty);
	for (const value of [
		"{",
		"{}",
		JSON.stringify({
			version: 1,
			members: [{ id: "a", name: "" }],
			expenses: [],
		}),
	]) {
		const result = loadGroup({ getItem: () => value });
		assert.deepEqual(result.group, empty);
		assert.ok(result.error);
	}
});
test("storage access failures return helpful errors", () => {
	const store = {
		getItem() {
			throw Error("blocked");
		},
		setItem() {
			throw Error("full");
		},
	};
	assert.ok(loadGroup(store).error);
	assert.match(saveGroup(store, empty), /save/i);
});
