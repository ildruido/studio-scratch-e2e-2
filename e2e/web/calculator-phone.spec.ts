import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 375, height: 700 } });

test("signed out at phone width: no sideways scroll, odd input gives a message, never NaN", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#bill").fill("100");
  for (const [bill, people] of [
    ["abc", "2"],
    ["", "2"],
    ["1e5", "2"],
    ["99999999999999", "2"],
    ["100", "1.5"],
    ["100", "101"],
    ["100", ""],
  ]) {
    await page.locator("#bill").fill(bill!);
    await page.locator("#people").fill(people!);
    const text = (await page.locator("#result").textContent()) ?? "";
    expect(text).not.toMatch(/NaN|Infinity|undefined/);
    if (bill !== "") expect(text.length).toBeGreaterThan(0);
  }
  await page.locator("#bill").fill("100");
  await page.locator("#people").fill("1");
  await page.getByRole("button", { name: "20%" }).click();
  await expect(page.locator("#result")).toHaveText("Each person pays 120.00");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});
