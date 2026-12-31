import { describe, it, expect, vi, beforeEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import { mountComponent } from "./helpers";
import App from "@/App.vue";
import { settingsService } from "@/shared/settings-service";
import * as Sentry from "@sentry/vue";

vi.mock("@sentry/vue", () => ({ captureException: vi.fn() }));

vi.mock("@/shared/settings-service", () => ({
  settingsService: {
    getCommonSettings: vi.fn().mockResolvedValue({
      success: true,
      payload: { dropzone: { name: "Test DZ" } },
    }),
  },
}));

describe("App.vue", () => {
  beforeEach(() => {
    settingsService.getCommonSettings.mockClear();
  });

  it("contains NavBar", async () => {
    const wrapper = await mountComponent(App);
    expect(wrapper.html()).toContain("nav");
  });

  it("contains router-view", async () => {
    const wrapper = await mountComponent(App);
    expect(wrapper.findComponent({ name: "RouterView" }).exists()).toBe(true);
  });

  it("contains footer with links", async () => {
    const wrapper = await mountComponent(App);
    const html = wrapper.html();
    expect(html).toContain("footer");
    expect(html).toContain("skdv.in");
  });

  it("sets <html lang> to the current locale (WCAG 3.1.1)", async () => {
    document.documentElement.lang = "en";
    await mountComponent(App);
    expect(document.documentElement.lang).toBe("de");
  });

  it("hides the loading overlay and sets the title once settings are loaded", async () => {
    const wrapper = await mountComponent(App);
    await flushPromises();
    expect(wrapper.vm.overlay).toBe(false);
    expect(document.title).toBe("Test DZ");
  });

  // the overlay blocks the whole app: it must always go away again
  it("hides the loading overlay even if loading the settings fails", async () => {
    const error = new Error("network down");
    settingsService.getCommonSettings.mockRejectedValueOnce(error);
    const wrapper = await mountComponent(App);
    await flushPromises();
    expect(wrapper.vm.overlay).toBe(false);
    expect(Sentry.captureException).toHaveBeenCalledWith(error);
  });

  it("gives the loading spinner an accessible name", async () => {
    const wrapper = await mountComponent(App);
    const spinner = wrapper.findComponent({ name: "VProgressCircular" });
    expect(spinner.attributes("aria-label")).toBe("loading");
    expect(spinner.attributes("role")).toBe("status");
  });

  it("shows a scroll-to-top button after the page is scrolled", async () => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 240,
    });
    const wrapper = await mountComponent(App);

    expect(wrapper.find('[aria-label="a11y.scrollToTop"]').exists()).toBe(true);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    window.dispatchEvent(new Event("scroll"));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[aria-label="a11y.scrollToTop"]').exists()).toBe(
      false,
    );
  });

  it("smoothly scrolls to the page top when requested", async () => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 240,
    });
    const wrapper = await mountComponent(App);

    await wrapper.find('[aria-label="a11y.scrollToTop"]').trigger("click");
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });
});
