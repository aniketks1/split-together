import { test, expect } from "@playwright/test";

test("exact and percentage splits validate, display and survive refresh", async ({
	page,
}) => {
	await page.goto("/");
	for (const name of ["Rahul", "Priya"]) {
		await page.getByLabel("Member name").fill(name);
		await page.getByRole("button", { name: "Add person" }).click();
	}
	await page.getByLabel("What was it for?").fill("Dinner");
	await page.getByLabel("Amount (₹)", { exact: true }).fill("100");
	await page.getByLabel("Split method").selectOption("exact");
	await page.getByLabel("Rahul (₹)", { exact: true }).fill("60");
	await page.getByLabel("Priya (₹)", { exact: true }).fill("30");
	await page.getByRole("button", { name: "Add expense", exact: true }).click();
	await expect(page.getByRole("alert")).toContainText("add up");
	await page.getByLabel("Priya (₹)", { exact: true }).fill("40");
	await page.getByRole("button", { name: "Add expense", exact: true }).click();
	await page.getByLabel("What was it for?").fill("Cab");
	await page.getByLabel("Amount (₹)", { exact: true }).fill("80");
	await page.getByLabel("Split method").selectOption("percentage");
	await page.getByLabel("Rahul (%)", { exact: true }).fill("25");
	await page.getByLabel("Priya (%)", { exact: true }).fill("75");
	await page.getByRole("button", { name: "Add expense", exact: true }).click();
	await page.reload();
	const expenses = page.getByRole("region", { name: /^Expenses/ });
	await expect(expenses).toContainText(
		"Exact amounts: Rahul ₹60.00, Priya ₹40.00",
	);
	await expect(expenses).toContainText(
		"Percentage split: Rahul ₹20.00, Priya ₹60.00",
	);
	await expect(page.getByRole("region", { name: "Settle up" })).toContainText(
		"₹100.00",
	);
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= window.innerWidth,
		),
	).toBe(true);
});

test("settlement updates balances, persists, and can be undone", async ({
	page,
}) => {
	await page.goto("/");
	for (const name of ["Rahul", "Priya"]) {
		await page.getByLabel("Member name").fill(name);
		await page.getByRole("button", { name: "Add person" }).click();
	}
	await page.getByLabel("What was it for?").fill("Dinner");
	await page.getByLabel("Amount (₹)", { exact: true }).fill("100");
	await page.getByRole("button", { name: "Add expense", exact: true }).click();
	await page
		.getByRole("button", { name: "Mark Priya to Rahul as settled" })
		.click();
	await expect(page.getByRole("region", { name: "Settle up" })).toContainText(
		"0 payments",
	);
	await expect(
		page
			.getByRole("region", { name: "Everyone’s balance" })
			.getByText("all square", { exact: true }),
	).toHaveCount(2);
	await page.reload();
	await expect(
		page.getByRole("heading", { name: "Recorded payments" }),
	).toBeVisible();
	await expect(page.getByRole("region", { name: "Settle up" })).toContainText(
		"Priya paid Rahul",
	);
	await page
		.getByRole("button", { name: "Undo payment from Priya to Rahul" })
		.click();
	await expect(
		page.getByRole("button", { name: "Mark Priya to Rahul as settled" }),
	).toBeVisible();
	await page
		.getByRole("button", { name: "Mark Priya to Rahul as settled" })
		.click();
	await page
		.getByRole("button", { name: "Delete Dinner", exact: true })
		.click();
	await expect(
		page.getByRole("button", { name: "Mark Rahul to Priya as settled" }),
	).toBeVisible();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= window.innerWidth,
		),
	).toBe(true);
	await page.screenshot({
		path: `test-results/payments-${test.info().project.name}.png`,
		fullPage: true,
	});
	await page.getByRole("button", { name: "Reset group", exact: true }).click();
	await page
		.getByRole("dialog")
		.getByRole("button", { name: "Reset group", exact: true })
		.click();
	await page.reload();
	await expect(
		page.getByRole("heading", { name: "Recorded payments" }),
	).toHaveCount(0);
});
