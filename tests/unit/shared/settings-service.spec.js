import { describe, it, expect, vi } from 'vitest'
import * as axios from 'axios'
import { settingsService, COMMON_SETTINGS_TIMEOUT_MS } from '@/shared/settings-service'

vi.mock('axios', () => ({ get: vi.fn() }))

describe('settings-service: getCommonSettings', () => {
  it('gives up after 15 seconds', async () => {
    axios.get.mockResolvedValueOnce({ status: 200, data: { success: true, payload: {} } })
    await settingsService.getCommonSettings('de')
    expect(COMMON_SETTINGS_TIMEOUT_MS).toBe(15000)
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringMatching(/\/settings\/common$/),
      expect.objectContaining({ timeout: 15000, headers: { 'Accept-Language': 'de' } })
    )
  })

  it('reports a timeout as a failed result instead of throwing', async () => {
    axios.get.mockRejectedValueOnce(Object.assign(new Error('timeout of 15000ms exceeded'), { code: 'ECONNABORTED' }))
    const result = await settingsService.getCommonSettings('de')
    expect(result.success).toBe(false)
  })
})
