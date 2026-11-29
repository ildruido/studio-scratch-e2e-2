import { expect, test } from "@playwright/test";
import { SIGN_IN_MODE, signUp, watchCsp } from "./helpers";

// These run against the real server and database (server/e2e/server.ts), in open sign-up mode.
test.describe("calculator", () => {
  test.skip(SIGN_IN_MODE !== "open", "the saved choice needs open sign-up in this app");

  test("works signed out: 100.00 at 20% over 3 people is 40.00 each", async ({ page }) => {
    const violations = await watchCsp(page);
    await page.goto("/");
    await page.locator("#bill").fill("100.00");
    await page.getByRole("button", { name: "20%" }).click();
    await page.locator("#people").fill("3");
    await expect(page.locator("#result")).toHaveText("Each person pays 40.00");
    expect(violations).toEqual([]);
  });

  test("rounds up to the cent and checks the input", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#result")).toHaveText("Enter the bill to see each person's share.");
    await page.locator("#bill").fill("100");
    await page.getByRole("button", { name: "15%" }).click();
    await page.locator("#people").fill("3");
    await expect(page.locator("#result")).toHaveText("Each person pays 38.34");
    await page.getByRole("button", { name: "Custom" }).click();
    await page.locator("#custom-tip").fill("10");
    await expect(page.locator("#result")).toHaveText("Each person pays 36.67");
    await page.locator("#custom-tip").fill("-5");
    await expect(page.locator("#result")).toContainText("Enter the tip");
    await page.locator("#custom-tip").fill("10");
    await page.locator("#people").fill("0");
    await expect(page.locator("#result")).toContainText("whole number of people");
    await page.locator("#people").fill("2");
    await page.locator("#bill").fill("-3");
    await expect(page.locator("#result")).toContainText("Enter the bill");
  });

  test("remembers my tip and group size after I sign out and in; others do not see it", async ({
    page,
    browser,
  }) => {
    const account = await signUp(page);
    await page.locator("#bill").fill("50");
    await page.getByRole("button", { name: "18%" }).click();
    await page.locator("#people").fill("4");
    await expect(page.locator("#save-note")).toHaveText("Your choice is saved.");

    await page.reload();
    await expect(page.locator("#people")).toHaveValue("4");
    await expect(page.getByRole("button", { name: "18%" })).toHaveAttribute("aria-pressed", "true");

    await page.locator("#sign-out").click();
    await expect(page.locator("#people")).toHaveValue("2"); // signed out: the defaults
    await page.locator("#sign-in-link").click();
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password").fill(account.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator("#session-bar")).toContainText(account.email);
    await expect(page.locator("#people")).toHaveValue("4");
    await expect(page.getByRole("button", { name: "18%" })).toHaveAttribute("aria-pressed", "true");

    // Changing a value and undoing it at once must not save the passing value.
    await page.locator("#people").fill("45");
    await page.locator("#people").fill("4");
    await expect(page.locator("#save-note")).toHaveText("");
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.locator("#people")).toHaveValue("4");
    // Going back to the saved value while a save is still on its way must leave that value stored.
    await page.route("**/api/db/doc**", async (route) => {
      if (route.request().method() === "PUT") await new Promise((r) => setTimeout(r, 1200));
      await route.continue();
    });
    await page.getByRole("button", { name: "20%" }).click();
    await page.waitForTimeout(500); // the 20% save is now on its way, slowly
    await page.getByRole("button", { name: "18%" }).click();
    await expect(page.locator("#save-note")).toHaveText("Your choice is saved.");
    await page.unroute("**/api/db/doc**");
    await page.reload();
    await expect(page.getByRole("button", { name: "18%" })).toHaveAttribute("aria-pressed", "true");
    // A failed load must never overwrite what is saved: 20% and 6 people, then the server fails.
    await page.getByRole("button", { name: "20%" }).click();
    await page.locator("#people").fill("6");
    await expect(page.locator("#save-note")).toHaveText("Your choice is saved.");
    await page.route("**/api/db/doc**", (route) =>
      route.request().method() === "GET" ? route.abort() : route.continue(),
    );
    await page.reload();
    await expect(page.locator("#save-note")).toHaveText("Could not load your saved choice.");
    await page.locator("#bill").fill("10");
    await page.locator("#people").fill("3");
    await page.getByRole("button", { name: "15%" }).click();
    await page.waitForTimeout(800);
    await page.unroute("**/api/db/doc**");
    await page.reload();
    await expect(page.locator("#people")).toHaveValue("6");
    await expect(page.getByRole("button", { name: "20%" })).toHaveAttribute("aria-pressed", "true");

    // A second person starts with the defaults.
    const other = await browser.newPage();
    await signUp(other);
    await expect(other.locator("#people")).toHaveValue("2");
    await other.close();
  });

  test("still calculates when the server cannot be reached", async ({ page }) => {
    await page.route("**/api/**", (route) => route.abort());
    await page.goto("/");
    await page.locator("#bill").fill("100.00");
    await page.getByRole("button", { name: "20%" }).click();
    await page.locator("#people").fill("3");
    await expect(page.locator("#result")).toHaveText("Each person pays 40.00");
  });
});
