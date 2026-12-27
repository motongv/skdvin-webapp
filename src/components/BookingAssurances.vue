<template>
  <section
    class="booking-assurances"
    :aria-labelledby="headingId"
  >
    <component
      :is="headingTag"
      :id="headingId"
      class="text-subtitle-1 font-weight-bold mb-2"
    >
      {{ $t("assurance.title") }}
    </component>
    <ul class="assurance-list">
      <li class="d-flex ga-3 mb-2">
        <v-icon
          icon="mdi-calendar-refresh"
          size="small"
          aria-hidden="true"
          class="mt-1"
        />
        <i18n-t
          v-if="email"
          keypath="assurance.cancel"
          tag="span"
        >
          <template #email>
            <a :href="`mailto:${email}`">{{ email }}</a>
          </template>
        </i18n-t>
        <span v-else>{{ $t("assurance.cancelNoEmail") }}</span>
      </li>
      <li class="d-flex ga-3 mb-2">
        <v-icon
          icon="mdi-weather-cloudy-clock"
          size="small"
          aria-hidden="true"
          class="mt-1"
        />
        <span>{{ $t("assurance.weather") }}</span>
      </li>
      <li class="d-flex ga-3">
        <v-icon
          icon="mdi-cash-multiple"
          size="small"
          aria-hidden="true"
          class="mt-1"
        />
        <span>{{ $t("assurance.payment") }}</span>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { computed, useId } from "vue";
import { useSettingsStore } from "@/stores/settings";

// Facts confirmed by the dropzone (2026-12-27): free cancellation/rebooking,
// a new date on bad weather, payment on site or by voucher.
defineProps({
  headingTag: { type: String, default: "h3" },
});

const headingId = `assurance-${useId()}`;
const settingsStore = useSettingsStore();
const email = computed(() => settingsStore.commonSettings?.dropzone?.email || "");
</script>

<style scoped>
.assurance-list {
  list-style: none;
  padding: 0;
}
</style>
