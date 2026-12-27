import { reactive, readonly } from "vue";

// One snackbar for the whole app (rendered by AppSnackbar in App.vue).
// Components call notify.success(text) / notify.error(text) instead of each
// keeping their own v-snackbar and hint refs.
const state = reactive({
  show: false,
  text: "",
  color: "success",
  timeout: 5000,
  action: null, // { label, handler } e.g. "Undo"
});

function show(text, color, options = {}) {
  state.text = text;
  state.color = color;
  // errors stay until dismissed: they usually need the user to act
  state.timeout = options.timeout ?? (color === "error" ? -1 : 5000);
  state.action = options.action ?? null;
  state.show = true;
}

export function useNotify() {
  return {
    state: readonly(state),
    success: (text, options) => show(text, "success", options),
    error: (text, options) => show(text, "error", options),
    info: (text, options) => show(text, "info", options),
    close: () => {
      state.show = false;
    },
    runAction: () => {
      const action = state.action;
      state.show = false;
      action?.handler();
    },
  };
}
