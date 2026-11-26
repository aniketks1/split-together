import test from "node:test";
import assert from "node:assert/strict";
import { initialTheme } from "../src/lib/theme.js";

test("saved theme wins; missing or invalid preference follows the system", () => {
	assert.equal(initialTheme("light", true), "light");
	assert.equal(initialTheme("dark", false), "dark");
	assert.equal(initialTheme(null, true), "dark");
	assert.equal(initialTheme("bad", false), "light");
});
