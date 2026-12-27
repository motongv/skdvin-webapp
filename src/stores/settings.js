import { defineStore } from 'pinia';
import { settingsService } from '../shared/settings-service';

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    settings: {},
    commonSettings: {
      dropzone: {
        name: '',
        email: '',
      },
    },
  }),

  getters: {
    // Note: Renamed to avoid conflicts with action names
    settingsGetter: (state) => state.settings,
    commonSettingsGetter: (state) => state.commonSettings,
    faqGetter: (state) => state.commonSettings.faq,
  },

  actions: {
    updateLocalSettings(settings) {
      this.settings = settings;
    },

    async getSettings(token) {
      const result = await settingsService.getSettings(token);
      this.settings = result.payload;
      return result;
    },

    async saveSettings(settings, token) {
      return await settingsService.saveSettings(settings, token);
    },

    async updateSettings(settingsToUpdate, token) {
      const settingsPayload = settingsToUpdate || this.settings;
      const result = await settingsService.updateSettings(settingsPayload, token);
      this.settings = result.payload;
      return result;
    },

    async getCommonSettings(locale) {
      const result = await settingsService.getCommonSettings(locale);
      // on failure keep what we have: components read commonSettings.dropzone
      if (result?.success) this.commonSettings = result.payload;
      return result;
    },
  },
});
