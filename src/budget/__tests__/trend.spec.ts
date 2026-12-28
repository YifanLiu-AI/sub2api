import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { amount, readUsage, summarize } from '../ledger'
import { labels } from '../labels'
import BudgetTrend from '../BudgetTrend.vue'

enableAutoUnmount(afterEach)
afterEach(() => vi.unstubAllGlobals())

const ledger = readUsage('date,model,requests,cost\n2024-02-01,Lab,2,1\n2024-02-03,Lab,2,2')
const budget = amount('28')
const props = {
  budget, month: '2024-02', labels: labels.en,
  totals: summarize(ledger, '2024-02', 3, budget)
}

// Observe the public vue-chartjs props without drawing or requiring a browser.
vi.mock('vue-chartjs', () => ({
  Line: {
    name: 'ChartProbe',
    props: ['data', 'options'],
    template: '<div />'
  }
}))
function withChart() {
  vi.stubGlobal('CanvasRenderingContext2D', class {})
  vi.stubGlobal('ResizeObserver', class {})
  return mount(BudgetTrend, { props })
}

describe('Budget trend', () => {
  it('uses one date scale and keeps the reported, estimated and budget series distinct', () => {
    const screen = withChart()
    const chart = screen.getComponent({ name: 'ChartProbe' })
    const { labels: days, datasets } = chart.props('data')
    expect(days).toHaveLength(29)
    expect(days[0]).toBe('1')
    expect(days[28]).toBe('29')
    expect(datasets.map((line: {label: string}) => line.label)).toEqual(['Spent', 'Estimate', 'Budget'])
    expect(datasets[0].data.slice(0, 5)).toEqual([1, 1, 3, null, null])
    expect(datasets[1].data.slice(0, 5)).toEqual([null, null, 3, 4, 5])
    expect(datasets[1].data[28]).toBe(29)
    expect(datasets[2].data).toEqual(Array(29).fill(28))
    expect(chart.props('options').animation).toBe(false)
    expect(chart.attributes('aria-label')).toContain('2024-02')
    expect(screen.get('#trend-caption').text()).toContain('$28.00')
    expect(screen.find('svg').exists()).toBe(false)
  })

  it('keeps chart labels exact for eight-place decimals and uses the installed tick formatter', async () => {
    const screen = withChart()
    const precise = amount('999999999999.99999999')
    await screen.setProps({ budget: precise, labels: labels.ja })
    const { plugins, scales } = screen.getComponent({ name: 'ChartProbe' }).props('options')
    expect(plugins.tooltip.callbacks.label({ datasetIndex: 2, dataIndex: 3 }))
      .toBe('予算 $999999999999.99999999')
    expect(plugins.tooltip.callbacks.title([{ label: '4' }])).toBe('2024-02-04')
    const axis = { chart: { options: { locale: 'en-US' } }, options: scales.y }
    const ticks = [{ value: 0 }, { value: 10 }, { value: 20 }]
    expect(scales.y.ticks.callback.call(axis, 10, 1, ticks)).toBe('$10')
  })

  it('removes estimates when the month is complete', async () => {
    const screen = withChart()
    await screen.setProps({ totals: summarize(ledger, '2024-02', 29, budget) })
    const datasets = screen.getComponent({ name: 'ChartProbe' }).props('data').datasets
    expect(datasets).toHaveLength(2)
    expect(datasets[0].data.at(-1)).toBe(3)
    expect(screen.findAll('thead th')).toHaveLength(3)
    expect(screen.find('.estimate').exists()).toBe(false)
  })

  it('makes daily costs and forecasts available even when chart rendering is unavailable', () => {
    vi.stubGlobal('CanvasRenderingContext2D', undefined)
    const screen = mount(BudgetTrend, { props })
    expect(screen.get('details').element.open).toBe(true)
    expect(screen.find('figure').exists()).toBe(false)
    const rows = screen.findAll('#daily-costs tbody tr')
    expect(rows).toHaveLength(29)
    expect(rows[1].findAll('td').map(cell => cell.text())).toEqual(['$0.00', '$1.00', '—'])
    expect(rows[28].findAll('td').map(cell => cell.text())).toEqual(['—', '—', '$29.00'])
    expect(screen.get('.table-scroll').attributes('tabindex')).toBe('0')
  })
})
