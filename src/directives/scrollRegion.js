// v-scroll-region="label" on a <v-table>: on narrow screens the table
// scrolls sideways, and keyboard users can only scroll a region they can
// focus (WCAG 2.1.1). Vuetify renders the scrolling wrapper itself, so the
// attributes are set here.
function apply(el, label) {
  const wrapper = el.querySelector(".v-table__wrapper") ?? el;
  wrapper.setAttribute("tabindex", "0");
  wrapper.setAttribute("role", "region");
  if (label) wrapper.setAttribute("aria-label", label);
}

export const vScrollRegion = {
  mounted: (el, binding) => apply(el, binding.value),
  updated: (el, binding) => apply(el, binding.value),
};
