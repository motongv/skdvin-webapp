import { describe, it, expect, vi } from 'vitest'
import { mountComponent, mockAdmin, createMockAppointmentsStore } from '../helpers'
import { createMockAppointment } from '../fixtures'

vi.mock('@/shared/appointment-service', () => ({
  appointmentService: {
    updateAppointmentState: vi.fn().mockResolvedValue({ success: true }),
  },
}))

// Lazy import to avoid hoisting issues with vi.mock
const getComponent = () => import('@/components/AppointmentOverview.vue').then(m => m.default)

describe('AppointmentOverview.vue', () => {
  it('renders appointment ID and customer name', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ appointmentId: 42 })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
    })
    const html = wrapper.html()
    expect(html).toContain('42')
    expect(html).toContain('John')
  })

  it('shows picOrVid count when > 0', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ picOrVid: 2, picAndVid: 0, handcam: 0 })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
    })
    expect(wrapper.html()).toContain('2')
  })

  it('hides picOrVid section when count is 0', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ picOrVid: 0, picAndVid: 0, handcam: 0 })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    // The count "0" should not appear for photo/vid sections
    expect(wrapper.find('[data-testid="picOrVid"]').exists()).toBe(false)
  })

  it('shows note when appointment has one', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ note: 'Special request' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    expect(wrapper.html()).toContain('Special request')
  })

  it('hides note section when note is empty', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ note: '' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
    })
    // No text area for empty notes
    expect(wrapper.find('textarea').exists()).toBe(false)
  })

  it('links the customer name to the details page with a real link (opens in new tab)', async () => {
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ appointmentId: 42 })
    const wrapper = await mountComponent(AppointmentOverview, { props: { appointment } })
    const link = wrapper.findComponent('a.appointment-link')
    expect(link.props('to')).toEqual({ name: 'appointment-details', params: { id: 42 } })
    // not the old <router-link custom> + <button role="link">
    expect(link.props('custom')).toBeUndefined()
    expect(wrapper.find('button[role="link"]').exists()).toBe(false)
  })

  it.each([
    ['UNCONFIRMED', 'warning', 'mdi-email-alert-outline'],
    ['CONFIRMED', 'info', 'mdi-check'],
    ['ACTIVE', 'success', 'mdi-parachute'],
    ['DONE', 'secondary', 'mdi-check-all'],
  ])('shows the %s state as text, not by colour only', async (state, color, icon) => {
    const AppointmentOverview = await getComponent()
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment: createMockAppointment({ state }) },
    })
    const chip = wrapper.findComponent({ name: 'VChip' })
    expect(chip.text()).toBe(`appointmentState.${state}`)
    expect(chip.props()).toMatchObject({ color, prependIcon: icon })
    expect(wrapper.classes()).toContain(`appointment-card--${state.toLowerCase()}`)
  })

  it('the state toggle reflects the current state', async () => {
    const AppointmentOverview = await getComponent()
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment: createMockAppointment({ state: 'ACTIVE' }) },
    })
    const toggle = wrapper.findComponent({ name: 'VBtnToggle' })
    expect(toggle.props('modelValue')).toBe('ACTIVE')
    const pressed = wrapper.findAllComponents({ name: 'VBtn' }).map((b) => [b.props('value'), b.attributes('aria-pressed')])
    expect(pressed).toEqual([['CONFIRMED', 'false'], ['ACTIVE', 'true'], ['DONE', 'false']])
  })

  it('a failed state change shows an error', async () => {
    const { appointmentService } = await import('@/shared/appointment-service')
    appointmentService.updateAppointmentState.mockResolvedValueOnce(new Error('nope'))
    const { useNotify } = await import('@/composables/useNotify')
    const AppointmentOverview = await getComponent()
    const appointment = createMockAppointment({ appointmentId: 7, state: 'CONFIRMED' })
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment },
      auth: mockAdmin(),
      stores: { appointments: createMockAppointmentsStore({ appointments: [appointment] }) },
    })
    await wrapper.vm.changeAppointmentState('ACTIVE')
    expect(useNotify().state).toMatchObject({ show: true, color: 'error', text: 'appointmentState.changeError' })
    useNotify().close()
  })

  it('does nothing when the current state is chosen again', async () => {
    const { appointmentService } = await import('@/shared/appointment-service')
    appointmentService.updateAppointmentState.mockClear()
    const AppointmentOverview = await getComponent()
    const wrapper = await mountComponent(AppointmentOverview, {
      props: { appointment: createMockAppointment({ state: 'DONE' }) },
      auth: mockAdmin(),
    })
    await wrapper.vm.changeAppointmentState('DONE')
    expect(appointmentService.updateAppointmentState).not.toHaveBeenCalled()
  })
})
