import { test, expect } from "../support/fixtures.js";
import { t } from "../support/ui.js";
import { adminJumpday, appointment, jumpday, slot } from "../support/data.js";

const nav = (page) => page.locator(".v-navigation-drawer");
const adminEntries = [
  "jumpday.jumpdays",
  "appointment.appointments",
  "voucher.legacy-vouchers",
  "tandemmaster.tandemmaster",
  "videoflyer.videoflyer",
  "research.research",
];

test.describe("roles", () => {
  test("admin sees all management pages and settings", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("admin");
    await page.goto("/de/home");
    for (const key of adminEntries)
      await expect(nav(page).getByText(t(key), { exact: true })).toBeVisible();
    await expect(nav(page).getByText(t("settings.settings"))).toBeVisible();
    await expect(nav(page).getByText(t("logout"))).toBeVisible();
    await expect(nav(page).getByText(t("login"))).toHaveCount(0);
  });

  test("moderator sees management pages but not settings", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("moderator");
    await page.goto("/de/home");
    for (const key of adminEntries)
      await expect(nav(page).getByText(t(key), { exact: true })).toBeVisible();
    await expect(nav(page).getByText(t("settings.settings"))).toHaveCount(0);
  });

  test("tandemmaster only sees the profile and the jumpdays", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("tandemmaster");
    await page.goto("/de/home");
    await expect(nav(page).getByText(t("profile"))).toBeVisible();
    await expect(
      nav(page).getByText(t("jumpday.jumpdays"), { exact: true }),
    ).toBeVisible();
    for (const key of adminEntries.filter((k) => k !== "jumpday.jumpdays"))
      await expect(nav(page).getByText(t(key), { exact: true })).toHaveCount(0);

    await nav(page).getByText(t("profile")).click();
    await expect(page).toHaveURL(/\/de\/profile$/);
    await expect(
      page.getByRole("heading", { level: 1, name: t("profile") }),
    ).toBeVisible();
    await expect(page.getByText("tm@e2e.example")).toBeVisible();
    // roles are shown with a readable name, not the raw claim value
    await expect(
      page
        .getByRole("listitem")
        .filter({ hasText: t("roleNames.ROLE_TANDEMMASTER") }),
    ).toBeVisible();
    await expect(page.getByText("ROLE_TANDEMMASTER")).toHaveCount(0);
  });

  test("access denied by the backend shows an error instead of data", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("tandemmaster");
    api.fail("GET /jumpday", 403, "Forbidden");
    await page.goto("/de/appointments");
    await expect(page.getByRole("alert")).toContainText(t("accessdenied"));
    await expect(
      page.getByRole("heading", { name: t("appointment.appointments") }),
    ).toHaveCount(0);
  });

  test("logout returns to the start page", async ({ page, api, loginAs }) => {
    await loginAs("admin");
    await page.goto("/de/home");
    await nav(page).getByText(t("logout")).click();
    const call = await page.evaluate(() => window.__e2e.logoutCalls[0]);
    expect(call.logoutParams.returnTo).toMatch(/^http:\/\/localhost:\d+$/);
  });
});

test.describe("read-only jumpdays for crew", () => {
  // a day with a booked appointment and assigned crew, incl. contact data
  // that the overview must not show
  const bookedDay = () =>
    jumpday(adminJumpday(), {
      slots: [
        slot("10:00", {
          tandemBooked: 1,
          tandemAvailable: 3,
          appointments: [appointment({ time: "10:00" })],
        }),
      ],
      tandemmaster: [
        {
          assigned: true,
          allday: true,
          from: null,
          to: null,
          note: null,
          flyer: {
            id: "tm1",
            firstName: "Stefan",
            lastName: "Tandem",
            email: "stefan@e2e.example",
            tel: "0170 999999",
            handcam: true,
            favorite: false,
          },
        },
      ],
      videoflyer: [
        {
          assigned: true,
          allday: false,
          from: "10:00",
          to: "14:00",
          note: "",
          flyer: {
            id: "vf1",
            firstName: "Dirk",
            lastName: "Video",
            email: "dirk@e2e.example",
            tel: "0170 888888",
            picAndVid: true,
            favorite: false,
          },
        },
      ],
    });

  for (const role of ["tandemmaster", "videoflyer"]) {
    test(`${role} sees slots and crew, but nothing to edit and no customer data`, async ({
      page,
      api,
      loginAs,
    }) => {
      await loginAs(role);
      api.setJumpdays([bookedDay()]);
      await page.goto("/de/jumpdays");

      await expect(
        page.getByRole("heading", { level: 1, name: t("jumpday.jumpdays") }),
      ).toBeVisible();
      await expect(page.getByText(t("jumpday.readonlyHint"))).toBeVisible();
      await expect
        .poll(() => api.calls("GET", "/jumpday/overview")[0]?.query)
        .toEqual({ month: adminJumpday().toFormat("yyyy-MM") });
      expect(api.calls("GET", "/jumpday")).toHaveLength(0);

      await expect(page.getByText(t("operating"))).toBeVisible();
      await expect(page.getByText("Stefan Tandem")).toBeVisible();
      await expect(page.getByText("Dirk Video")).toBeVisible();
      const slotCard = page.locator(".v-card").filter({
        has: page.locator(".v-card-title", { hasText: /^10:00$/ }),
      });
      await expect(
        slotCard.getByRole("row", { name: t("tandem.tandems") }),
      ).toContainText(/4\s*1\s*3/);

      // day statistics, summed over the slots
      const stats = page.locator(".v-card").filter({
        has: page.getByRole("heading", { name: t("statistics.header") }),
      });
      await expect(stats).toBeVisible();
      await expect(
        stats.getByText(t("tandems.booked")).locator("xpath=.."),
      ).toHaveText(new RegExp(`^\\s*${t("tandems.booked")}\\s*1\\s*$`));
      await expect(
        stats.getByText(t("tandems.available")).locator("xpath=.."),
      ).toHaveText(new RegExp(`^\\s*${t("tandems.available")}\\s*3\\s*$`));

      // nothing to change
      await expect(page.getByLabel(t("operating"))).toHaveCount(0);
      await expect(page.getByRole("combobox")).toHaveCount(0);
      // no customer or crew contact data
      for (const text of [
        "Erika",
        "erika@e2e.example",
        "stefan@e2e.example",
        "0170 999999",
        "dirk@e2e.example",
      ])
        await expect(page.getByText(text)).toHaveCount(0);
    });
  }

  test("a day without jumping says so", async ({ page, api, loginAs }) => {
    await loginAs("tandemmaster");
    api.setJumpdays([]);
    await page.goto("/de/jumpdays");
    await expect(page.getByText(t("jumpday.noOperation"))).toBeVisible();
    await expect(page.getByText(t("statistics.header"))).toHaveCount(0);
  });

  test("admins keep the full, editable page", async ({
    page,
    api,
    loginAs,
  }) => {
    await loginAs("admin");
    await page.goto("/de/jumpdays");
    await expect(page.getByLabel(t("operating"))).toBeVisible();
    await expect.poll(() => api.calls("GET", "/jumpday").length).toBe(1);
    expect(api.calls("GET", "/jumpday/overview")).toHaveLength(0);
    await expect(page.getByText(t("jumpday.readonlyHint"))).toHaveCount(0);
  });
});
