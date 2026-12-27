import { describe, it, expect } from 'vitest'
import { mountComponent, createMockSettingsStore } from '../helpers'
import BookingAssurances from '@/components/BookingAssurances.vue'

const mountWith = (commonSettings, props = {}) =>
  mountComponent(BookingAssurances, {
    props,
    stores: { settings: createMockSettingsStore({ commonSettings }) },
    stubs: { 'i18n-t': { props: ['keypath'], template: '<span :data-keypath="keypath"><slot name="email" /></span>' } },
  })

describe('BookingAssurances.vue', () => {
  it('lists cancellation, weather and payment', async () => {
    const wrapper = await mountWith({ dropzone: { email: 'info@dz.example' } })
    const text = wrapper.text()
    expect(wrapper.findAll('li')).toHaveLength(3)
    expect(text).toContain('assurance.weather')
    expect(text).toContain('assurance.payment')
    expect(wrapper.find('h3').text()).toBe('assurance.title')
  })

  it('links the dropzone email for cancellations', async () => {
    const wrapper = await mountWith({ dropzone: { email: 'info@dz.example' } })
    expect(wrapper.find('[data-keypath="assurance.cancel"]').exists()).toBe(true)
    expect(wrapper.find('a').attributes('href')).toBe('mailto:info@dz.example')
  })

  it('still states free cancellation without an email in the settings', async () => {
    const wrapper = await mountWith({ dropzone: {} })
    expect(wrapper.find('a').exists()).toBe(false)
    expect(wrapper.text()).toContain('assurance.cancelNoEmail')
  })

  it('uses the given heading level and names the section by it', async () => {
    const wrapper = await mountWith({ dropzone: {} }, { headingTag: 'h4' })
    const heading = wrapper.find('h4')
    expect(heading.exists()).toBe(true)
    expect(wrapper.find('section').attributes('aria-labelledby')).toBe(heading.attributes('id'))
  })
})
