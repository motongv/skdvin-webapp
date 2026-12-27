import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";

// .env.e2e shortens the 15 s timeout to 1.5 s
test.describe("startup", () => {
  test("a hanging backend shows a message with retry instead of an endless spinner", async ({ page, api }) => {
    api.hang("GET /settings/common");
    await page.goto("/de/home");
    const alert = page.getByRole("alert").filter({ hasText: t("startup.unavailableTitle") });
    await expect(alert).toBeVisible({ timeout: 10000 });
    await expect(page.locator(".v-overlay--active")).toHaveCount(0);

    api.unhang("GET /settings/common");
    await alert.getByRole("button", { name: t("startup.retry") }).click();
    await expect(alert).toHaveCount(0);
    await expect(page).toHaveTitle("E2E Dropzone");
  });

  test("a failing backend shows the message too", async ({ page, api }) => {
    api.fail("GET /settings/common", 503, "down");
    await page.goto("/de/home");
    await expect(page.getByRole("alert").filter({ hasText: t("startup.unavailableTitle") })).toBeVisible();
  });
});
