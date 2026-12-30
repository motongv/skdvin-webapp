import { describe, it, expect } from "vitest";
import { mountComponent, mockAdmin } from "../helpers";
import AvailableVideoflyerPanel from "@/components/AvailableVideoflyerPanel.vue";

const createMockVideoflyerAssignment = (overrides = {}) => ({
  flyer: {
    id: 1,
    firstName: "Anna",
    lastName: "Schmidt",
    picAndVid: true,
  },
  assigned: true,
  allday: false,
  from: "09:00",
  to: "17:00",
  note: "",
  ...overrides,
});

describe("AvailableVideoflyerPanel.vue", () => {
  it("renders available videoflyer heading", async () => {
    const wrapper = await mountComponent(AvailableVideoflyerPanel, {
      props: { videoflyers: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("videoflyer.available");
  });

  it("can hide the picAndVid column (read-only overview has no such flag)", async () => {
    const wrapper = await mountComponent(AvailableVideoflyerPanel, {
      props: {
        videoflyers: [createMockVideoflyerAssignment()],
        showPicAndVid: false,
      },
    });
    expect(wrapper.html()).not.toContain("picAndVid.picAndVid");
    expect(wrapper.findAll("tbody td")).toHaveLength(5);
    expect(wrapper.text()).toContain("Anna Schmidt");
  });

  it("renders videoflyer names when provided", async () => {
    const videoflyers = [createMockVideoflyerAssignment()];
    const wrapper = await mountComponent(AvailableVideoflyerPanel, {
      props: { videoflyers },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("Anna");
    expect(wrapper.html()).toContain("Schmidt");
  });

  it("renders time columns", async () => {
    const wrapper = await mountComponent(AvailableVideoflyerPanel, {
      props: { videoflyers: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("from");
    expect(wrapper.html()).toContain("to");
  });

  it("renders from/to times for assigned videoflyer", async () => {
    const videoflyers = [
      createMockVideoflyerAssignment({ from: "10:00", to: "18:00" }),
    ];
    const wrapper = await mountComponent(AvailableVideoflyerPanel, {
      props: { videoflyers },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("10:00");
    expect(wrapper.html()).toContain("18:00");
  });

  it("renders picAndVid column header", async () => {
    const wrapper = await mountComponent(AvailableVideoflyerPanel, {
      props: { videoflyers: [] },
      auth: mockAdmin(),
    });
    expect(wrapper.html()).toContain("picAndVid.picAndVid");
  });
});
