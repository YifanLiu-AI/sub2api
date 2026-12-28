import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import CampusOverview from '../CampusOverview.vue'

enableAutoUnmount(afterEach)

function render(locale: string) {
  return mount(CampusOverview, {
    props: { siteName: 'CCF' },
    global: { plugins: [createI18n({ legacy: false, locale })] }
  })
}

describe('Campus home', () => {
  it('keeps the overview and student features in the original order', () => {
    const page = render('en')
    const sections = page.findAll('section')
    expect(sections.map(section => section.get('h2').text())).toEqual([
      'Service overview', 'Services'
    ])
    for (const section of sections) {
      expect(section.attributes('aria-labelledby')).toBe(section.get('h2').attributes('id'))
    }
    expect(sections[0].findAll('dt')).toHaveLength(4)
    expect(sections[1].findAll('h3').map(title => title.text())).toEqual([
      'OpenAI-compatible', 'Campus projects', 'Model catalogue', 'Usage monitoring'
    ])
    expect(sections[0].get('summary').text()).toMatch(/not live/)
    expect(sections[0].get('details').attributes('open')).toBeUndefined()
    expect(sections[0].findAll('dd').map(item => item.text())).toEqual([
      '99.9%', '<200ms', '10+', '24/7'
    ])
    expect(page.find('svg').exists()).toBe(false)
    expect(page.text()).not.toContain('All systems operational')
  })

  it('translates the service list and distinguishes example numbers from telemetry', () => {
    const page = render('zh-CN')
    expect(page.get('summary').text()).toContain('非实时')
    expect(page.get('dl').text()).toContain('可用率')
    expect(page.findAll('h3').map(item => item.text())).toContain('用量明细')
    expect(page.findAll('h3')).toHaveLength(4)
  })

  it('keeps the CCF motto when the displayed site name changes', async () => {
    const page = render('en')
    const footer = page.get('footer')
    expect(footer.text()).toContain('CCF · Campus · Care · Future')
    await page.setProps({ siteName: 'Campus Lab' })
    expect(footer.text()).toContain('Campus Lab · Campus · Care · Future')
  })

  it.each([
    ['en', 'en', 'Budget planner'],
    ['zh-CN', 'zh', '预算试算'],
    ['ja-JP', 'ja', '予算の試算']
  ])('offers the optional planner in the footer for %s', (locale, lang, caption) => {
    const page = render(locale)
    expect(page.find('section a').exists()).toBe(false)
    const tool = page.get('footer a')
    expect(tool.text()).toBe(caption)
    expect(tool.attributes('href')).toBe(`/Budget.html#${lang}`)
  })
})
