<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import BudgetTrend from './BudgetTrend.vue'
import sample from '../../examples/usage.csv?raw'
import { amount, daysIn, InputError, MAX_BYTES, money, readUsage, summarize } from './ledger'
import { labels, problems, type Language } from './labels'

function initialLanguage(): Language {
  const preferred = window.location.hash.slice(1)
  if (preferred === 'zh' || preferred === 'en' || preferred === 'ja') return preferred
  const tag = navigator.language.toLowerCase().split('-')[0]
  return tag === 'zh' || tag === 'ja' ? tag : 'en'
}
const lang = ref(initialLanguage())
const t = computed(() => labels[lang.value])
const rows = shallowRef(readUsage(sample))
const months = computed(() => Array.from(new Set(rows.value.map(r => r.date.slice(0,7)))).sort().reverse())
const month = ref(months.value[0])
const lastDay = () => rows.value.reduce((last,row) =>
  row.date.startsWith(month.value) ? Math.max(last,Number(row.date.slice(8))) : last, 1)
const through = ref(lastDay())
const limit = ref('20.00')
const selected = ref('')
const error = shallowRef<InputError | null>(null)
const pending = ref(false)
const file = ref<HTMLInputElement>()
const page = ref(0)
const perPage = 6
const sampleURL = 'data:text/csv;charset=utf-8,' + encodeURIComponent(sample)
let generation = 0
const budget = computed(() => {
  try { return amount(limit.value) } catch { return null }
})
const totals = computed(() => budget.value === null ? null :
  summarize(rows.value, month.value, through.value, budget.value))
const difference = computed(() => (totals.value?.projection ?? 0n) - (budget.value ?? 0n))
const visible = computed(() => totals.value?.models.slice(page.value*perPage, (page.value+1)*perPage) ?? [])
const pages = computed(() => Math.ceil((totals.value?.models.length ?? 0) / perPage))
const alert = computed(() => {
  const err = error.value
  if (!err) return ''
  return (err.line ? t.value.line + ' ' + err.line + ' · ' : '') + problems[lang.value][err.code] + ' ' + t.value.kept
})
function share(cost: bigint) {
  const total = totals.value?.spent ?? 0n
  return total === 0n ? 0 : Number((cost * 10000n + total/2n) / total) / 100
}
function allowance(n: bigint) {
  return n > 0n && n < 1000000n ? '< $0.01' : money(n / 1000000n * 1000000n)
}
function magnitude(n: bigint) { return money(n < 0n ? -n : n) }
function replaceRows(data: ReturnType<typeof readUsage>, name: string) {
  rows.value = data
  selected.value = name
  month.value = months.value[0]
  through.value = lastDay()
  page.value = 0
  error.value = null
}
function restore() {
  generation++
  pending.value = false
  limit.value = '20.00'
  replaceRows(readUsage(sample), '')
}
async function open(event: Event) {
  const input = event.target as HTMLInputElement
  const next = input.files?.[0]
  if (!next) return
  input.value = ''
  const id = ++generation
  pending.value = true
  try {
    if (!/\.csv$/i.test(next.name)) throw new InputError('read')
    if (next.size > MAX_BYTES) throw new InputError('size')
    const bytes = await next.arrayBuffer()
    if (id !== generation) return
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    replaceRows(readUsage(text), next.name)
  } catch (err) {
    if (id === generation) error.value = err instanceof InputError ? err : new InputError('read')
  } finally {
    if (id === generation) pending.value = false
  }
}
watch(month, () => { through.value = lastDay(); page.value = 0 }, {flush:'sync'})
watch(through, () => { page.value = 0 })
watch(lang, () => {
  document.documentElement.lang = lang.value === 'zh' ? 'zh-CN' : lang.value
  document.title = 'CCF · ' + t.value.name
}, { immediate:true })
window.addEventListener('pagehide', restore)
onUnmounted(() => { generation++; window.removeEventListener('pagehide', restore) })
</script>

<template>
  <header>
    <div class="nav">
      <span class="brand"><b>CCF</b><span>{{ t.name }}</span></span>
      <div class="inline">
        <span class="local">{{ t.local }}</span>
        <select id="language" v-model="lang" :aria-label="t.language">
          <option value="zh">中文</option><option value="en">English</option><option value="ja">日本語</option>
        </select>
      </div>
    </div>
  </header>
  <main>
    <div class="lead">
      <div>
        <h1>{{ t.heading }}</h1>
        <p class="source" role="status">{{ selected ? t.file + ' · ' + selected : t.source }}</p>
      </div>
      <div class="actions" :aria-busy="pending">
        <a :href="sampleURL" download="usage.csv">{{ t.template }}</a>
        <button id="restore" @click="restore">{{ t.restore }}</button>
        <button id="open" class="primary" @click="file?.click()">{{ pending ? t.loading : t.open }}</button>
        <input id="csv" ref="file" type="file" :aria-label="t.open" hidden accept=".csv" @change="open">
      </div>
    </div>
    <p v-if="alert" class="alert" role="alert">{{ alert }}</p>
    <form @submit.prevent>
      <label>{{ t.limit }}<input id="limit" v-model="limit" type="text" inputmode="decimal"
        autocomplete="off" :aria-invalid="budget === null"
        :aria-describedby="budget === null ? 'budget-error' : undefined"></label>
      <label>{{ t.month }}<select id="month" v-model="month">
        <option v-for="key in months" :key="key" :value="key">{{ key }}</option>
      </select></label>
      <label>{{ t.through }}<select id="through" v-model="through">
        <option v-for="day in daysIn(month)" :key="day" :value="day">{{ month + '-' + String(day).padStart(2,'0') }}</option>
      </select></label>
    </form>
    <p v-if="!totals" id="budget-error" class="alert" role="alert">{{ t.emptyBudget }}</p>
    <template v-if="totals && budget !== null">
      <section class="summary" aria-live="polite">
        <div><h2>{{ t.today }}</h2><b id="spent">{{ money(totals.spent) }}</b></div>
        <div><h2>{{ totals.remaining < 0n ? t.over : t.leftover }}</h2>
          <b id="left" :class="totals.remaining < 0n ? 'warn' : 'ok'">{{ magnitude(totals.remaining) }}</b>
        </div>
        <div><h2>{{ t.expected }}</h2><b id="estimate" :class="{ warn: difference > 0n }">{{ money(totals.projection) }}</b></div>
        <div><h2>{{ t.perDay }}</h2>
          <b v-if="totals.perDay !== null" id="daily" :title="money(totals.perDay)">{{ allowance(totals.perDay) }}</b><span v-else id="ended">{{ t.ended }}</span>
        </div>
      </section>
      <div class="columns">
        <section class="panel">
          <h2>{{ t.trend }}</h2>
          <p id="forecast" :class="difference > 0n ? 'warn' : 'ok'" role="status">
            <template v-if="!totals.daysLeft">{{ t.ended }}</template>
            <template v-else-if="difference">{{ difference > 0n ? t.high : t.low }} <strong>{{ magnitude(difference) }}</strong></template>
            <template v-else>{{ t.even }}</template>
          </p>
          <BudgetTrend :totals="totals" :budget="budget" :month="month" :labels="t" />
        </section>
        <section class="panel">
          <div class="between"><h2>{{ t.breakdown }}</h2><span class="muted">{{ t.calls }} · {{ String(totals.requests) }}</span></div>
          <p v-if="!visible.length">{{ t.none }}</p>
          <div v-else class="table-scroll" tabindex="0" role="region" :aria-label="t.breakdown">
            <table id="models" :aria-label="t.breakdown">
              <thead><tr>
                <th scope="col">{{ t.model }}</th><th scope="col">{{ t.calls }}</th>
                <th scope="col">{{ t.cost }}</th><th scope="col">{{ t.share }}</th>
              </tr></thead>
              <tbody><tr v-for="model in visible" :key="model.name">
                <th scope="row"><bdi>{{ model.name }}</bdi></th>
                <td>{{ String(model.requests) }}</td><td>{{ money(model.cost) }}</td><td>{{ share(model.cost) }}%</td>
              </tr></tbody>
            </table>
          </div>
          <div v-if="pages > 1" class="between pager">
            <button :disabled="page === 0" @click="page--">{{ t.previous }}</button>
            <span aria-live="polite">{{ page+1 }} / {{ pages }}</span>
            <button :disabled="page+1 === pages" @click="page++">{{ t.next }}</button>
          </div>
        </section>
      </div>
    </template>
    <section class="notes">
      <h2>{{ t.notes }}</h2>
      <p><code>date,model,requests,cost</code> · <code>Time,Model,Billed Cost</code></p>
      <p>{{ t.format }}</p>
      <p>{{ t.formula }}</p>
      <p v-if="totals && totals.perDay !== null">{{ t.perDay }} · {{ money(totals.perDay) }}</p>
    </section>
  </main>
</template>

<style src="./planner.css"></style>
