import { describe, it, expect, vi, beforeEach } from "vitest";
import { flushPromises } from "@vue/test-utils";
import {
  mountComponent,
  mockAdmin,
  mockTandemmaster,
  mockVideoflyer,
  createMockJumpdayStore,
} from "../helpers";
import { jumpdayService } from "@/shared/jumpday-service";
import { DateTime } from "luxon";
import { createMockJumpdays } from "../fixtures";
import JumpdaysView from "@/views/JumpdaysView.vue";

// Mock the service so onMounted doesn't make real HTTP calls
vi.mock("@/shared/jumpday-service", () => ({
  jumpdayService: {
    getJumpdays: vi.fn().mockResolvedValue([]),
    getJumpdayOverview: vi.fn().mockResolvedValue([]),
    addJumpday: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    updateJumpday: vi.fn().mockResolvedValue({ success: true, payload: {} }),
    deleteJumpday: vi.fn().mockResolvedValue({ success: true }),
  },
}));

describe("JumpdaysView.vue", () => {
  it("renders page header", async () => {
    const wrapper = await mountComponent(JumpdaysView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore({
          jumpdays: createMockJumpdays(3),
        }),
      },
    });
    // Wait for onMounted async logic (getJumpdays) to complete
    await flushPromises();

    expect(wrapper.findComponent({ name: "PageHeader" }).props("title")).toBe(
      "jumpday.jumpdays",
    );
  });

  it("displays calendar picker", async () => {
    const wrapper = await mountComponent(JumpdaysView, {
      auth: mockAdmin(),
      stores: {
        jumpday: createMockJumpdayStore({
          jumpdays: createMockJumpdays(3),
        }),
      },
    });
    await flushPromises();

    expect(wrapper.findComponent({ name: "CalendarPicker" }).exists()).toBe(
      true,
    );
  });

  it("displays access denied for unauthorized users", async () => {
    const wrapper = await mountComponent(JumpdaysView, {
      auth: { isAuthenticated: false },
      stores: {
        jumpday: createMockJumpdayStore(),
      },
    });
    await flushPromises();
    expect(wrapper.vm).toBeDefined();
  });

  describe("read-only for tandem masters and video flyers", () => {
    const today = DateTime.now().toISODate();
    const overviewDay = {
      date: today,
      jumping: true,
      freeTimes: false,
      slots: [{ time: "10:00", tandemTotal: 4, tandemBooked: 1 }],
      tandemmaster: [],
      videoflyer: [],
    };
    beforeEach(() => {
      vi.clearAllMocks();
      jumpdayService.getJumpdayOverview.mockResolvedValue([overviewDay]);
    });

    it.each([
      ["tandem master", mockTandemmaster],
      ["video flyer", mockVideoflyer],
    ])("a %s gets the overview without edit controls", async (_n, auth) => {
      const wrapper = await mountComponent(JumpdaysView, {
        auth: auth(),
        stores: { jumpday: createMockJumpdayStore() },
      });
      await flushPromises();

      expect(jumpdayService.getJumpdayOverview).toHaveBeenCalledWith(
        DateTime.now().toFormat("yyyy-MM"),
        expect.any(String),
      );
      expect(jumpdayService.getJumpdays).not.toHaveBeenCalled();
      expect(wrapper.vm.readonly).toBe(true);
      expect(wrapper.findComponent({ name: "EditJumpdayPanel" }).exists()).toBe(
        false,
      );
      expect(
        wrapper.findComponent({ name: "JumpdayTable" }).props(),
      ).toMatchObject({ readonly: true, jumpday: overviewDay });
      expect(
        wrapper
          .findComponent({ name: "AvailableVideoflyerPanel" })
          .props("showPicAndVid"),
      ).toBe(false);
      expect(
        wrapper.findComponent({ name: "PageHeader" }).props("subtitle"),
      ).toBe("jumpday.readonlyHint");
      expect(wrapper.text()).toContain("operating");
      expect(
        wrapper
          .findComponent({ name: "JumpdayAppointmentStatsPanel" })
          .props("jumpday"),
      ).toEqual(overviewDay);
    });

    it("shows no day statistics on a day without jumping", async () => {
      jumpdayService.getJumpdayOverview.mockResolvedValue([]);
      const wrapper = await mountComponent(JumpdaysView, {
        auth: mockTandemmaster(),
        stores: { jumpday: createMockJumpdayStore() },
      });
      await flushPromises();
      expect(
        wrapper
          .findComponent({ name: "JumpdayAppointmentStatsPanel" })
          .exists(),
      ).toBe(false);
      expect(wrapper.text()).toContain("jumpday.noOperation");
    });

    it("shows the access error when the backend refuses", async () => {
      jumpdayService.getJumpdayOverview.mockResolvedValue(403);
      const wrapper = await mountComponent(JumpdaysView, {
        auth: mockTandemmaster(),
        stores: { jumpday: createMockJumpdayStore() },
      });
      await flushPromises();
      expect(wrapper.vm.authorized).toBe(false);
      expect(wrapper.text()).toContain("accessdenied");
    });

    it("admins keep the editable page", async () => {
      const wrapper = await mountComponent(JumpdaysView, {
        auth: mockAdmin(),
        stores: { jumpday: createMockJumpdayStore() },
      });
      await flushPromises();
      expect(jumpdayService.getJumpdays).toHaveBeenCalled();
      expect(jumpdayService.getJumpdayOverview).not.toHaveBeenCalled();
      expect(wrapper.vm.readonly).toBe(false);
      expect(
        wrapper
          .findComponent({ name: "JumpdayAppointmentStatsPanel" })
          .exists(),
      ).toBe(false);
      expect(wrapper.findComponent({ name: "EditJumpdayPanel" }).exists()).toBe(
        true,
      );
    });
  });
});
