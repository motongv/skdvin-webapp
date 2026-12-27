import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSettingsStore } from '@/stores/settings'
import { settingsService } from '@/shared/settings-service'

vi.mock('@/shared/settings-service', () => ({
  settingsService: { getCommonSettings: vi.fn() },
}))

describe('settings store: getCommonSettings', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('stores the settings on success', async () => {
    settingsService.getCommonSettings.mockResolvedValueOnce({ success: true, payload: { dropzone: { name: 'DZ' } } })
    const store = useSettingsStore()
    const result = await store.getCommonSettings('de')
    expect(result.success).toBe(true)
    expect(store.commonSettings.dropzone.name).toBe('DZ')
  })

  // components read commonSettings.dropzone: it must never become undefined
  it('keeps the previous settings when loading fails', async () => {
    settingsService.getCommonSettings.mockResolvedValueOnce({ success: false, message: 'timeout' })
    const store = useSettingsStore()
    const before = store.commonSettings
    const result = await store.getCommonSettings('de')
    expect(result.success).toBe(false)
    expect(store.commonSettings).toBe(before)
  })
})
