<script setup lang="ts">
import { computed, onUnmounted, shallowRef } from 'vue'
import {
  CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip, Ticks,
  type ChartData, type ChartOptions
} from 'chart.js'
import { Line } from 'vue-chartjs'
import { estimateAt, money, SCALE, type summarize } from './ledger'
import type { BudgetLabels } from './labels'

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip)

const props = defineProps<{
  month: string
  totals: ReturnType<typeof summarize>
  budget: bigint
  labels: BudgetLabels
}>()

// Browsers without a chart surface still get the complete numeric series.
const available = typeof CanvasRenderingContext2D !== 'undefined'
  && typeof ResizeObserver !== 'undefined'
function theme() {
  const style = getComputedStyle(document.documentElement)
  const token = (name: string) => style.getPropertyValue('--' + name).trim()
  return {
    actual: token('teal'), estimate: token('blue'), budget: token('amber'),
    text: token('muted'), grid: token('line'), family: style.fontFamily
  }
}
const colors = shallowRef(theme())
const preferences = ['(prefers-color-scheme: dark)', '(prefers-contrast: more)']
  .map(query => window.matchMedia?.(query))
function refreshTheme() { colors.value = theme() }
preferences.forEach(pref => pref?.addEventListener?.('change', refreshTheme))
onUnmounted(() => preferences.forEach(pref => pref?.removeEventListener?.('change', refreshTheme)))

const calendar = computed(() => {
  const { cumulative, days, through, spent } = props.totals
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1
    const actual = cumulative[i] ?? null
    return {
      day, actual,
      cost: actual === null ? null : actual - (cumulative[i - 1] ?? 0n),
      estimate: day > through ? estimateAt(spent, through, day) : null
    }
  })
})
const series = computed(() => {
  const { totals, labels } = props
  const { actual, estimate, budget } = colors.value
  const rows = calendar.value
  return [
    { label: labels.actual, color: actual, dash: [], values: rows.map(row => row.actual) },
    ...(totals.daysLeft ? [{
      label: labels.estimate, color: estimate, dash: [7, 4],
      // Join the forecast to the final reported value without inventing future usage.
      values: rows.map(row => row.day === totals.through ? totals.spent : row.estimate)
    }] : []),
    { label: labels.budget, color: budget, dash: [2, 4], values: rows.map(() => props.budget) }
  ]
})
// Floating point is only used by the chart scale. Labels and the ledger stay exact.
const data = computed<ChartData<'line'>>(() => ({
  labels: calendar.value.map(row => String(row.day)),
  datasets: series.value.map(({ label, color, dash, values }) => ({
    label, data: values.map(value => value === null ? null : Number(value) / Number(SCALE)),
    borderColor: color, backgroundColor: color, borderWidth: 2,
    borderDash: dash, pointRadius: dash.length ? 0 : 2
  }))
}))
const options = computed<ChartOptions<'line'>>(() => {
  const { text, grid, family } = colors.value
  const ticks = { color: text, font: { family }, maxTicksLimit: 7 }
  const values = series.value
  const month = props.month
  return {
    animation: false,
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: { grid: { display: false }, ticks: { ...ticks, maxRotation: 0 } },
      y: { beginAtZero: true, grid: { color: grid }, ticks: {
        ...ticks, format: { notation: 'compact', maximumSignificantDigits: 4 },
        callback(value, index, all) {
          return '$' + Ticks.formatters.numeric.call(this, Number(value), index, all)
        }
      } }
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        titleFont: { family }, bodyFont: { family },
        callbacks: {
          title: items => items.length ? month + '-' + items[0].label.padStart(2, '0') : month,
          label: ({ datasetIndex, dataIndex }) => {
            const line = values[datasetIndex]
            const raw = line.values[dataIndex]
            return raw === null ? '' : line.label + ' ' + money(raw)
          }
        }
      }
    }
  }
})
</script>

<template>
  <figure v-if="available">
    <div class="plot">
      <Line :data="data" :options="options" update-mode="none"
        :aria-label="month + ' · ' + labels.trend + ' (USD)'" aria-describedby="trend-caption forecast" />
    </div>
    <figcaption id="trend-caption">
      <span class="actual">{{ labels.actual }} {{ money(totals.spent) }}</span>
      <span v-if="totals.daysLeft" class="estimate">{{ labels.estimate }} {{ money(totals.projection) }}</span>
      <span class="cap">{{ labels.budget }} {{ money(budget) }}</span>
    </figcaption>
  </figure>
  <details :open="!available">
    <summary>{{ labels.dayCost }} · {{ month }}</summary>
    <div class="table-scroll" tabindex="0" role="region" :aria-label="labels.dayCost">
      <table id="daily-costs" :aria-label="month + ' · ' + labels.dayCost">
        <thead><tr>
          <th scope="col">{{ labels.day }}</th>
          <th scope="col">{{ labels.cost }}</th>
          <th scope="col">{{ labels.cumulative }}</th>
          <th v-if="totals.daysLeft" scope="col">{{ labels.estimate }}</th>
        </tr></thead>
        <tbody><tr v-for="row in calendar" :key="row.day">
          <th scope="row">{{ row.day }}</th>
          <td>{{ row.cost === null ? '—' : money(row.cost) }}</td>
          <td>{{ row.actual === null ? '—' : money(row.actual) }}</td>
          <td v-if="totals.daysLeft">{{ row.estimate === null ? '—' : money(row.estimate) }}</td>
        </tr></tbody>
      </table>
    </div>
  </details>
</template>
