<template>
  <v-app>
    <NavBar />
    <v-main>
      <v-alert
        v-if="settingsUnavailable"
        type="error"
        class="ma-4"
        role="alert"
        :title="$t('startup.unavailableTitle')"
        :text="$t('startup.unavailableText')"
      >
        <template #append>
          <v-btn
            variant="flat"
            color="error"
            prepend-icon="mdi-refresh"
            @click="loadSettingsAtStartup"
          >
            {{ $t('startup.retry') }}
          </v-btn>
        </template>
      </v-alert>
      <router-view />
      <v-footer>
        <v-row
          justify="center"
          no-gutters
        >
          <v-btn
            v-for="link in links"
            :key="link.name"
            :href="link.url"
            target="_blank"
            rel="noopener noreferrer"
            variant="text"
            rounded
            class="mt-2"
          >
            {{ $t(link.name) }}
          </v-btn>
          <v-col
            class="py-2 text-center"
            cols="12"
          >
            &copy; {{ new Date().getFullYear() }} —
            <strong>skdv.in / mydropzone.de</strong>
          </v-col>
        </v-row>
      </v-footer>
    </v-main>
    <AppSnackbar />
    <v-overlay
      v-model="overlay"
      class="align-center justify-center"
      persistent
    >
      <v-progress-circular
        indeterminate
        size="64"
        color="primary"
        role="status"
        :aria-label="$t('loading')"
      />
    </v-overlay>
  </v-app>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useLocale } from 'vuetify';
import { useRouter } from 'vue-router';
import * as Sentry from "@sentry/vue";
import NavBar from "@/components/NavBar.vue";
import AppSnackbar from "@/components/AppSnackbar.vue";
import { useSettingsStore } from "@/stores/settings";
import { useAppointmentsStore } from "@/stores/appointments";

const { locale } = useI18n();
const { current: vuetifyLocale } = useLocale();
const router = useRouter();
const settingsStore = useSettingsStore();
const appointmentsStore = useAppointmentsStore();

// Sync vue-i18n locale (set by the /:lang route guard) with Vuetify and with
// the Accept-Language the appointments store sends to the backend.
watch(locale, (newLocale) => {
  vuetifyLocale.value = newLocale;
  appointmentsStore.setLocale(newLocale);
  // Screen readers pick pronunciation from <html lang> (WCAG 3.1.1)
  document.documentElement.lang = newLocale;
}, { immediate: true });

const overlay = ref(false);
// the settings could not be loaded (backend down, slow or timed out)
const settingsUnavailable = ref(false);
const links = [
  {
    url: "https://skdv.in/datenschutzerklaerung/",
    name: "privacyStatement",
  },
  {
    url: "https://skdv.in/impressum/",
    name: "imprint",
  },
];

async function loadSettingsAtStartup() {
  overlay.value = true;
  try {
    // The route's /:lang guard sets the locale during the initial navigation,
    // which finishes after mount: wait for it so /en/... loads English data.
    await router.isReady();
    const result = await settingsStore.getCommonSettings(locale.value);
    settingsUnavailable.value = !result?.success;
    if (settingsStore.commonSettings?.dropzone?.name) {
      document.title = settingsStore.commonSettings.dropzone.name;
    }
  } catch (error) {
    settingsUnavailable.value = true;
    Sentry.captureException(error);
  } finally {
    // Never leave the app blocked behind the overlay: the request has a
    // timeout, and on failure the alert above offers a retry.
    overlay.value = false;
  }
}

onMounted(loadSettingsAtStartup);

defineExpose({ overlay, settingsUnavailable, loadSettingsAtStartup });
</script>

<style>
/* Inline links in text use the theme's primary color (5.6:1 on white).
   Buttons and list items rendered as <a> keep their own Vuetify colors. */
a:not(.v-btn):not(.v-list-item) {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
  text-underline-offset: 2px;
}

a:not(.v-btn):not(.v-list-item):hover {
  text-decoration-thickness: 2px;
}
</style>
