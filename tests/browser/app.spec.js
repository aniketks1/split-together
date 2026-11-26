import { test, expect } from "@playwright/test";
test("sample group, validation, persistence, theme, deletion and reset", async ({
	page,
}) => {
	const errors = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.goto("/");
	await expect(
		page.getByRole("button", { name: "Add expense", exact: true }),
	).toBeDisabled();
	for (const name of ["Rahul", "Priya", "Aman"]) {
		await page.getByLabel("Member name").fill(name);
		await page.getByRole("button", { name: "Add person" }).click();
	}
	await page.getByLabel("Member name").fill("RAHUL");
	await page.getByRole("button", { name: "Add person" }).click();
	await expect(page.getByRole("alert")).toContainText("already");
	async function add(title, amount, payer, skipRahul = false) {
		await page.getByLabel("What was it for?").fill(title);
		await page.getByLabel("Amount (₹)").fill(amount);
		await page.getByLabel("Paid by").selectOption({ label: payer });
		await page
			.getByRole("checkbox", { name: "Rahul", exact: true })
			.setChecked(!skipRahul);
		await page
			.getByRole("button", { name: "Add expense", exact: true })
			.click();
	}
	await add("Dinner", "900", "Rahul");
	await add("Cab", "300", "Priya", true);
	await add("Snacks", "150", "Aman");
	const balances = page.getByRole("region", { name: "Everyone’s balance" });
	await expect(balances).toContainText("₹550.00");
	await expect(balances).toContainText("₹200.00");
	await expect(balances).toContainText("₹350.00");
	await expect(page.getByRole("region", { name: "Settle up" })).toContainText(
		"2 payments",
	);
	await page.getByRole("button", { name: "Remove Rahul", exact: true }).click();
	await expect(page.getByRole("alert")).toContainText("expenses");
	await page.getByRole("button", { name: /Switch to .* theme/ }).click();
	const theme = await page.locator("html").getAttribute("class");
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("class", theme);
	await expect(balances).toContainText("₹550.00");
	await page
		.getByLabel("Filter expenses by member")
		.selectOption({ label: "Rahul" });
	// Rahul does not pay or share the cab.
	await expect(
		page.getByRole("heading", { name: "Cab", exact: true }),
	).toHaveCount(0);
	await page.getByLabel("Filter expenses by member").selectOption("");
	await page
		.getByRole("button", { name: "Delete Snacks", exact: true })
		.click();
	await expect(balances).toContainText("₹600.00");
	await page.screenshot({
		path: `test-results/ledger-${test.info().project.name}.png`,
		fullPage: true,
	});
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= window.innerWidth,
		),
	).toBe(true);
	await page.getByRole("button", { name: "Reset group", exact: true }).click();
	await expect(page.getByRole("dialog")).toBeVisible();
	await page.getByRole("button", { name: "Keep group" }).click();
	await expect(
		page.getByRole("heading", { name: "Dinner", exact: true }),
	).toBeVisible();
	await page.getByRole("button", { name: "Reset group", exact: true }).click();
	await page
		.getByRole("dialog")
		.getByRole("button", { name: "Reset group", exact: true })
		.click();
	await page.reload();
	await expect(page.getByText("0 / 10 people")).toBeVisible();
	expect(errors).toEqual([]);
});
