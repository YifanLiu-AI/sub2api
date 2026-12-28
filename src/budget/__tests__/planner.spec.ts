import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import BudgetPlanner from '../BudgetPlanner.vue'
import BudgetLink from '../BudgetLink.vue'

enableAutoUnmount(afterEach)
const setup = () => mount(BudgetPlanner)
const start = 'date,model,requests,cost\n'
async function fixture(wrapper: ReturnType<typeof setup>, csv: string, name = 'summary.csv') {
  const input = wrapper.get('#csv')
  const bytes = new TextEncoder().encode(csv)
  const data = { name, size:bytes.byteLength, arrayBuffer: async () => bytes.buffer }
  Object.defineProperty(input.element, 'files', { configurable:true, value:[data] })
  await input.trigger('change')
  await flushPromises()
}

describe('Budget planner', () => {
  it('lets a student change a budget without changing usage', async () => {
    const screen = setup()
    expect(screen.get('#daily').text()).toBe('$0.53')
    expect(screen.get('#daily').attributes('title')).toBe('$0.53333333')
    expect(screen.get('#forecast').text()).toContain('$4.00')
    await screen.get('#limit').setValue('30')
    expect(screen.get('#spent').text()).toBe('$12.00')
    expect(screen.get('#left').text()).toBe('$18.00')
    expect(screen.get('#estimate').text()).toBe('$24.00')
    expect(screen.get('#daily').text()).toBe('$1.20')
    await screen.get('#limit').setValue('0')
    expect(screen.get('#daily').text()).toBe('$0.00')
    expect(screen.get('#left').classes()).toContain('warn')
    await screen.get('#limit').setValue('')
    expect(screen.find('#daily').exists()).toBe(false)
    expect(screen.find('[role=alert]').exists()).toBe(true)
    await screen.get('#restore').trigger('click')
    expect(screen.get('#spent').text()).toBe('$12.00')
  })

  it('changes languages and handles the end of the month', async () => {
    const screen = setup()
    await screen.get('#language').setValue('ja')
    expect(screen.text()).toContain('今月の予算')
    await screen.get('#language').setValue('zh')
    expect(screen.text()).toContain('月度预算试算')
    await screen.get('#through').setValue('30')
    expect(screen.get('#ended').text()).toBe('本月已结束')
    expect(screen.get('#estimate').text()).toBe('$12.00')
  })

  it('imports the billed amount, shows only the selected month and escapes model names', async () => {
    const screen = setup()
    const request = vi.spyOn(globalThis, 'fetch')
    try {
      await fixture(screen, 'Time,Model,Original Cost,Billed Cost\n2024-03-01T03:00:00Z,<i>demo</i>,4,0.3\n2024-02-29,b,2,1')
      expect(screen.get('#spent').text()).toBe('$0.30')
      expect(screen.get('#models').text()).toContain('<i>demo</i>')
      expect(screen.find('#models i').exists()).toBe(false)
      await screen.get('#month').setValue('2024-02')
      expect(screen.get('#spent').text()).toBe('$1.00')
      expect(screen.find('#ended').exists()).toBe(true)
      expect(request).not.toHaveBeenCalled()
    } finally {
      request.mockRestore()
    }
  })

  it('keeps imported data and pinpoints the first invalid row', async () => {
    const screen = setup()
    await screen.get('#language').setValue('en')
    await fixture(screen,start + '2024-04-02,alpha,3,2.22')
    await fixture(screen,start + '2025-04-01,other,3,5\n2025-04-02,other,4,','broken.csv')
    expect(screen.get('[role=alert]').text()).toContain('Line 3')
    expect(screen.get('.source').text()).toContain('summary.csv')
    expect(screen.get('#spent').text()).toBe('$2.22')
    await screen.get('#restore').trigger('click')
    expect(screen.find('[role=alert]').exists()).toBe(false)
    expect(screen.get('#spent').text()).toBe('$12.00')
  })

  it('keeps large breakdowns readable and clears on leaving', async () => {
    const screen = setup()
    await fixture(screen,start + Array.from({length: 8}, (_,i) => '2024-06-01,A'+i+',1,0').join('\n'))
    expect(screen.findAll('#models tbody tr')).toHaveLength(6)
    await screen.get('.pager button:last-child').trigger('click')
    expect(screen.findAll('#models tbody tr')).toHaveLength(2)
    window.dispatchEvent(new Event('pagehide'))
    await flushPromises()
    expect(screen.find('.pager').exists()).toBe(false)
    expect(screen.get('#spent').text()).toBe('$12.00')
  })

  it('reports the entire invalid budget instead of truncating it, with linked feedback', async () => {
    const screen = setup()
    const input = screen.get('#limit')
    expect(input.attributes('maxlength')).toBeUndefined()
    await input.setValue('123456789012.123456789')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(screen.get('[role=alert]').attributes('id'))
    expect(screen.find('#spent').exists()).toBe(false)
    await input.setValue('123456789012.12345678')
    expect(input.attributes('aria-describedby')).toBeUndefined()
    expect(screen.get('#left').text()).toBe('$123456789000.12345678')
  })

  it('keeps the sample CSV downloadable after a user imports another bill', async () => {
    const screen = setup()
    const download = screen.get('a[download="usage.csv"]')
    const sample = download.attributes('href')
    expect(decodeURIComponent(sample)).toContain('date,model,requests,cost')
    await fixture(screen, start + '2025-11-23,MyResearchModel,50,0.001')
    expect(download.attributes('href')).toBe(sample)
    expect(screen.get('#models').text()).toContain('MyResearchModel')
    expect(screen.get('#spent').text()).toBe('$0.001')
  })

  it('ignores a delayed import if the sample has already been restored', async () => {
    const screen = setup()
    let complete!: (value: ArrayBufferLike) => void
    const pending = new Promise<ArrayBufferLike>(resolve => { complete = resolve })
    const input = screen.get('#csv')
    Object.defineProperty(input.element, 'files', {
      configurable: true, value: [{ name: 'old.csv', size: 50, arrayBuffer: () => pending }]
    })
    await input.trigger('change')
    expect(screen.get('.actions').attributes('aria-busy')).toBe('true')
    await screen.get('#restore').trigger('click')
    complete(new TextEncoder().encode(start + '2025-04-02,alpha,1,0.10').buffer)
    await flushPromises()
    expect(screen.get('.actions').attributes('aria-busy')).toBe('false')
    expect(screen.get('#spent').text()).toBe('$12.00')
    expect(screen.get('.source').text()).not.toContain('old.csv')
  })

  it('links to the standalone file with just the interface language', () => {
    const i18n = createI18n({ legacy:false, locale:'zh-CN' })
    const link = mount(BudgetLink, { global:{ plugins:[i18n] } })
    expect(link.text()).toBe('预算试算')
    expect(link.get('a').attributes('href')).toBe('/Budget.html#zh')
  })
})
