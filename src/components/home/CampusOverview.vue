<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import BudgetLink from '@/budget/BudgetLink.vue'

defineProps<{ siteName: string }>()

const { locale } = useI18n()
const zh = computed(() => locale.value.startsWith('zh'))
const year = new Date().getFullYear()

// These are the campus template's example values. They are not telemetry.
const sample = [
  ['99.9%', 'Uptime (30d)', '近 30 天可用率'],
  ['<200ms', 'Latency p95', 'P95 延迟'],
  ['10+', 'Models', '模型数'],
  ['24/7', 'Service hours', '服务时段']
]

const features = computed(() => zh.value ? [
  ['OpenAI 兼容接口', 'Python SDK · Chat Completions'],
  ['校园项目', '个人工作区与项目用量'],
  ['模型目录', '可用模型与渠道状态'],
  ['用量明细', '请求、费用与 CSV 导出']
] : [
  ['OpenAI-compatible', 'Python SDK · Chat Completions'],
  ['Campus projects', 'Personal workspace and project usage'],
  ['Model catalogue', 'Available models and channel status'],
  ['Usage monitoring', 'Requests, costs and CSV export']
])
</script>

<template>
  <section aria-labelledby="campus-overview">
    <h2 id="campus-overview">{{ zh ? '服务概览' : 'Service overview' }}</h2>
    <details>
      <summary>{{ zh ? '示例指标（非实时）' : 'Example figures · not live' }}</summary>
      <dl>
        <div v-for="[value, en, cn] in sample" :key="en">
          <dt>{{ zh ? cn : en }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>
    </details>
  </section>
  <div class="sections">
    <section aria-labelledby="campus-features">
      <h2 id="campus-features">{{ zh ? '服务项目' : 'Services' }}</h2>
      <div v-for="[heading, description] in features" :key="heading" class="service">
        <h3>{{ heading }}</h3>
        <p>{{ description }}</p>
      </div>
    </section>
    <slot />
  </div>
  <footer>
    <span>© {{ year }} {{ siteName }} · Campus · Care · Future</span>
    <BudgetLink />
  </footer>
</template>

<style scoped>
section, .sections { min-width: 0 }
section[aria-labelledby=campus-overview] { border-block: 1px solid var(--line); padding-block: .85rem }
h2, h3 { font-weight: 600 }
h2 { font-size: 1.15rem }
#campus-overview { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
summary { color: var(--link); cursor: pointer; width: fit-content }
dl, .sections { display: grid; gap: 1rem }
dl { grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); margin-top: .9rem }
dd { font-variant-numeric: tabular-nums; font-size: 1.35rem }
.sections { grid-template-columns: 2fr 3fr; gap: clamp(1.4rem, 4vw, 3.5rem); margin-block: 1.6rem }
.service { padding-block: .8rem }
.service + .service { border-top: 1px solid var(--line) }
dt, p, footer { color: var(--quiet); font-size: .98rem }
footer { border-top: 1px solid var(--line); padding-block: 1.1rem; display: flex; flex-wrap: wrap; gap: .75rem; justify-content: space-between }
footer a { color: var(--link); text-decoration: underline; text-underline-offset: .2em }
@media (max-width: 46rem) {
  .sections { grid-template-columns: minmax(0, 1fr) }
  dl { grid-template-columns: repeat(2, minmax(0, 1fr)) }
}
</style>
