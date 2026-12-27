<template>
  <v-card
    class="appointment-card"
    :class="`appointment-card--${state.toLowerCase()}`"
  >
    <v-card-item>
      <v-card-title class="text-subtitle-1 font-weight-bold text-wrap">
        <router-link
          class="appointment-link"
          :to="{
            name: 'appointment-details',
            params: { id: appointment.appointmentId },
          }"
        >
          {{ appointment.appointmentId }} {{ customerName }}
        </router-link>
      </v-card-title>
      <v-chip
        size="small"
        :color="stateColor"
        :prepend-icon="stateIcon"
        variant="tonal"
        label
        class="mt-1"
      >
        {{ $t(`appointmentState.${state}`) }}
      </v-chip>
    </v-card-item>
    <v-card-text class="pb-2">
      <p>{{ appointment.tandem }}x {{ $t("tandem.tandem") }}</p>
      <p v-if="appointment.picOrVid > 0">
        {{ appointment.picOrVid }}x {{ $t("picOrVid.picOrVid") }}
      </p>
      <p v-if="appointment.picAndVid > 0">
        {{ appointment.picAndVid }}x {{ $t("picAndVid.picAndVid") }}
      </p>
      <p v-if="appointment.handcam > 0">
        {{ appointment.handcam }}x {{ $t("handcam.handcam") }}
      </p>
      <p
        v-if="appointment.note"
        class="appointment-note text-body-2 mt-2"
      >
        <v-icon
          icon="mdi-note-text-outline"
          size="small"
          aria-hidden="true"
        />
        {{ appointment.note }}
      </p>
    </v-card-text>
    <v-card-actions class="pt-0">
      <!-- the toggle reflects the current state; clicking another one changes it -->
      <v-btn-toggle
        :model-value="state"
        :aria-label="$t('appointmentState.label', { name: customerName })"
        role="group"
        density="compact"
        variant="outlined"
        color="primary"
        divided
        mandatory
        :disabled="loading"
        @update:model-value="changeAppointmentState"
      >
        <v-btn
          v-for="option in stateOptions"
          :key="option"
          :value="option"
          size="small"
          :aria-pressed="state === option ? 'true' : 'false'"
        >
          {{ $t(`appointmentState.${option}`) }}
        </v-btn>
      </v-btn-toggle>
      <v-progress-circular
        v-if="loading"
        indeterminate
        size="18"
        width="2"
        class="ml-2"
        :aria-label="$t('loading')"
      />
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth0 } from "@auth0/auth0-vue";
import { useAppointmentsStore } from "@/stores/appointments";
import { useNotify } from "@/composables/useNotify";

const props = defineProps({
  appointment: {
    type: Object,
    default: () => ({}),
  },
});

const STATE_STYLE = {
  UNCONFIRMED: { color: "warning", icon: "mdi-email-alert-outline" },
  CONFIRMED: { color: "info", icon: "mdi-check" },
  ACTIVE: { color: "success", icon: "mdi-parachute" },
  DONE: { color: "secondary", icon: "mdi-check-all" },
};
// staff move appointments between these; UNCONFIRMED is set by the system
const stateOptions = ["CONFIRMED", "ACTIVE", "DONE"];

const { t } = useI18n();
const auth = useAuth0();
const appointmentsStore = useAppointmentsStore();
const notify = useNotify();

const loading = ref(false);

const state = computed(() => props.appointment.state || "CONFIRMED");
const stateColor = computed(() => STATE_STYLE[state.value]?.color);
const stateIcon = computed(() => STATE_STYLE[state.value]?.icon);
const customerName = computed(
  () => `${props.appointment.customer?.firstName ?? ""} ${props.appointment.customer?.lastName ?? ""}`.trim()
);

async function changeAppointmentState(newState) {
  if (!newState || newState === state.value) return;
  loading.value = true;
  try {
    const token = await auth.getAccessTokenSilently();
    const error = await appointmentsStore.updateAppointmentState(
      props.appointment.appointmentId,
      { state: newState },
      token
    );
    if (error) {
      notify.error(t("appointmentState.changeError"));
    }
  } finally {
    loading.value = false;
  }
}

defineExpose({ changeAppointmentState });
</script>

<style scoped>
/* the state is shown as text (chip); the border is an extra cue only */
.appointment-card {
  border-left: 6px solid transparent;
}

.appointment-card--unconfirmed {
  border-left-color: rgb(var(--v-theme-warning));
}

.appointment-card--confirmed {
  border-left-color: rgb(var(--v-theme-info));
}

.appointment-card--active {
  border-left-color: rgb(var(--v-theme-success));
}

.appointment-card--done {
  border-left-color: rgb(var(--v-theme-secondary));
}

.appointment-link {
  font-weight: 500;
}

.appointment-note {
  background: rgba(var(--v-theme-warning), 0.08);
  border-radius: 4px;
  padding: 4px 8px;
  white-space: pre-line;
}
</style>
