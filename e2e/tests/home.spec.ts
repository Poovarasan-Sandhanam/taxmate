import { expect, test } from "@playwright/test";

test("the home page reaches the API", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "TaxMate" })).toBeVisible();
  await expect(page.getByText("API: ok")).toBeVisible();
});
