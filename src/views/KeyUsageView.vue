<template>
  <div class="usage-page flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-dark-950 dark:text-white">
    <!-- Header (same pattern as HomeView) -->
    <header class="relative z-20 px-4 py-3 sm:px-6">
      <nav class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <router-link to="/home" class="flex items-center gap-3">
          <div class="h-10 w-10 overflow-hidden rounded-xl shadow-md">
            <img :src="siteLogo || '/logo.png'" alt="" class="h-full w-full object-contain" />
          </div>
          <span class="text-lg font-semibold tracking-tight text-gray-900 dark:text-neutral-100">{{ siteName }}</span>
        </router-link>
        <div class="flex flex-wrap items-center gap-2 text-sm">
          <LocaleSwitcher />
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="rounded-lg px-2 py-2 text-gray-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800"
            :title="t('home.viewDocs')"
          >
            {{ t('home.viewDocs') }}
          </a>
          <button
            @click="toggleTheme"
            class="rounded-lg px-2 py-2 text-gray-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800"
            :title="isDark ? t('home.switchToLight') : t('home.switchToDark')"
          >
            {{ isDark ? t('home.switchToLight') : t('home.switchToDark') }}
          </button>
        </div>
      </nav>
    </header>

    <!-- Main Content -->
    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6">
      <div class="mx-auto mb-6 max-w-xl">
        <h1 class="mb-4 text-2xl font-bold">{{ t('keyUsage.title') }}</h1>
        <label for="usage-key" class="mb-1 block text-sm font-medium">API Key</label>
        <div class="flex flex-col gap-2 sm:flex-row">
          <div class="flex min-w-0 flex-1 items-center gap-2">
            <input
              v-model="apiKey"
              :type="keyVisible ? 'text' : 'password'"
              id="usage-key"
              class="h-11 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 dark:border-neutral-600 dark:bg-[#0d0d0d] dark:text-white"
              @keydown.enter="queryKey"
            />
            <button
              @click="keyVisible = !keyVisible"
              class="min-h-11 rounded-lg px-2 text-sm hover:bg-gray-100 dark:hover:bg-neutral-800"
              aria-controls="usage-key"
            >
              {{ keyVisible ? (locale === 'zh' ? '隐藏' : 'Hide') : (locale === 'zh' ? '显示' : 'Show') }}
            </button>
          </div>
          <button
            @click="queryKey"
            :disabled="isQuerying"
            class="min-h-11 rounded-lg bg-neutral-700 px-5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-70"
          >
            {{ isQuerying ? t('keyUsage.querying') : t('keyUsage.query') }}
          </button>
        </div>
        <p class="mt-2 text-xs text-gray-600 dark:text-neutral-300">
          {{ locale === 'zh' ? '查询会将 API Key 发送至本站。' : 'This query sends the API key to this site.' }}
        </p>

        <!-- Date Range Picker -->
        <div v-if="showDatePicker" class="mt-4">
          <div class="flex flex-wrap items-center gap-2 justify-center">
            <span class="text-xs text-gray-600 dark:text-neutral-300">{{ t('keyUsage.dateRange') }}</span>
            <button
              v-for="range in dateRanges"
              :key="range.key"
              @click="setDateRange(range.key)"
              :aria-pressed="currentRange === range.key"
              class="rounded-lg border px-3 py-2 text-sm"
              :class="currentRange === range.key
                ? 'bg-neutral-600 text-white border-neutral-600/60'
                : 'border-gray-200 bg-white text-gray-700 dark:border-neutral-800/60 dark:bg-[#0d0d0d] dark:text-neutral-200 hover:border-neutral-600/50 dark:hover:border-dark-600'"
            >{{ range.label }}</button>
            <div v-if="currentRange === 'custom'" class="flex flex-wrap items-center justify-center gap-2">
              <input
                v-model="customStartDate"
                :aria-label="t('dates.startDate')"
                type="date"
                class="text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 dark:border-neutral-800/60 dark:bg-[#0d0d0d] dark:text-white"
              />
              <span class="text-xs text-gray-600 dark:text-neutral-300">-</span>
              <input
                v-model="customEndDate"
                :aria-label="t('dates.endDate')"
                type="date"
                class="text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 dark:border-neutral-800/60 dark:bg-[#0d0d0d] dark:text-white"
              />
              <button
                @click="queryKey"
                class="text-xs px-3 py-1.5 rounded-lg bg-neutral-600 text-white hover:bg-neutral-600"
              >{{ t('keyUsage.apply') }}</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Results Container -->
      <div v-if="showResults">
        <p v-if="showLoading" role="status" class="text-center text-sm">{{ t('keyUsage.querying') }}</p>

        <!-- Result Content -->
        <div v-else-if="resultData" class="space-y-6">
          <!-- Status Badge -->
          <div v-if="statusInfo" class="flex flex-wrap items-center justify-center gap-2">
            <span class="text-sm font-medium text-gray-900 dark:text-neutral-100">{{ statusInfo.label }}</span>
            <span class="text-xs text-gray-600 dark:text-neutral-300">|</span>
            <span class="text-sm" :class="statusInfo.isActive ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'">
              {{ statusInfo.statusText }}
            </span>
          </div>

          <div v-if="quotaItems.length" :class="quotaGridClass">
            <section
              v-for="(item, i) in quotaItems"
              :key="i"
              class="min-w-0 rounded-xl border border-gray-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#0d0d0d]"
            >
              <h2 class="text-sm font-medium text-gray-600 dark:text-neutral-300">{{ item.title }}</h2>
              <p class="mt-1 text-xl font-semibold tabular-nums">{{ item.amount }}</p>
              <template v-if="!item.isBalance">
                <p class="mt-2 text-sm">
                  {{ t('keyUsage.used') }} {{ item.pct == null ? '—' : `${item.pct}%` }}
                </p>
                <meter
                  v-if="item.pct != null"
                  class="block w-full"
                  min="0"
                  max="100"
                  :value="item.pct"
                  :aria-label="item.title + ' · ' + t('keyUsage.used')"
                >{{ item.pct }}%</meter>
                <p v-if="item.resetAt" class="mt-1 text-sm tabular-nums text-gray-600 dark:text-neutral-300">
                  {{ t('common.reset') }} · {{ formatResetTime(item.resetAt) }}
                </p>
              </template>
            </section>
          </div>

          <!-- Detail Card -->
          <div
            v-if="detailRows.length > 0"
            class="rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-neutral-800/60 dark:bg-[#0d0d0d]"
          >
            <div class="px-4 py-3 border-b border-gray-200 dark:border-neutral-800/60">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.detailInfo') }}</h2>
            </div>
            <div class="divide-y divide-gray-100 dark:divide-dark-800">
              <div
                v-for="(row, i) in detailRows"
                :key="i"
                class="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <span class="text-sm text-gray-800 dark:text-neutral-200">{{ row.label }}</span>
                <span class="text-sm font-semibold tabular-nums" :class="row.valueClass || 'text-gray-900 dark:text-neutral-100'">
                  {{ row.value }}
                </span>
              </div>
            </div>
          </div>

          <!-- Usage Stats Card -->
          <div
            v-if="usageStatCells.length > 0"
            class="rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-neutral-800/60 dark:bg-[#0d0d0d]"
          >
            <div class="px-4 py-3 border-b border-gray-200 dark:border-neutral-800/60">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.tokenStats') }}</h2>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-200 dark:bg-neutral-800">
              <div
                v-for="(cell, i) in usageStatCells"
                :key="i"
                class="bg-white px-4 py-3 dark:bg-[#0d0d0d]"
              >
                <div class="text-xs text-gray-600 dark:text-neutral-300 mb-1">{{ cell.label }}</div>
                <div class="text-sm font-semibold tabular-nums text-gray-900 dark:text-neutral-100">{{ cell.value }}</div>
              </div>
            </div>
          </div>

          <!-- Daily Usage Table -->
          <div
            v-if="showDailyUsage"
            class="rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-neutral-800/60 dark:bg-[#0d0d0d]"
          >
            <div class="flex flex-col gap-3 px-4 py-3 border-b border-gray-200 dark:border-neutral-800/60 sm:flex-row sm:items-center sm:justify-between">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.dailyDetail') }}</h2>
              <div class="inline-flex flex-wrap rounded-lg border border-gray-200 bg-white p-0.5 dark:border-neutral-800/60 dark:bg-dark-950">
                <button
                  v-for="option in dailyUsageOptions"
                  :key="option.value"
                  @click="setDailyUsageDays(option.value)"
                  :aria-pressed="dailyUsageDays === option.value"
                  class="min-w-12 rounded-md px-3 py-2 text-sm font-medium"
                  :class="dailyUsageDays === option.value
                    ? 'bg-neutral-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-800'"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
            <div v-if="dailyUsageRows.length > 0" class="overflow-x-auto" role="region" tabindex="0" :aria-label="t('keyUsage.dailyDetail')">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-200 dark:border-neutral-800/60 bg-gray-50 dark:bg-[#0d0d0d]">
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.date') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.requests') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.inputTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.outputTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.cacheReadTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.cacheWriteTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.cost') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in dailyUsageRows"
                    :key="row.date"
                    class="border-b border-gray-100 last:border-b-0 dark:border-neutral-800/60"
                  >
                    <td class="px-4 py-3 text-sm font-medium whitespace-nowrap text-gray-900 dark:text-neutral-100">{{ row.date }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(row.requests) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(row.input_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(row.output_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(row.cache_read_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(row.cache_write_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right font-medium text-gray-900 dark:text-neutral-100">{{ usd(row.actual_cost != null ? row.actual_cost : row.cost) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="px-8 py-8 text-center text-sm text-gray-600 dark:text-neutral-300">
              {{ t('keyUsage.noDailyUsage') }}
            </div>
          </div>

          <!-- Model Stats Table -->
          <div
            v-if="modelStats.length > 0"
            class="rounded-2xl border border-gray-200 bg-white overflow-hidden dark:border-neutral-800/60 dark:bg-[#0d0d0d]"
          >
            <div class="px-4 py-3 border-b border-gray-200 dark:border-neutral-800/60">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.modelStats') }}</h2>
            </div>
            <div class="overflow-x-auto" role="region" tabindex="0" :aria-label="t('keyUsage.modelStats')">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-200 dark:border-neutral-800/60 bg-gray-50 dark:bg-[#0d0d0d]">
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.model') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.requests') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.inputTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.outputTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.cacheCreationTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.cacheReadTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.totalTokens') }}</th>
                    <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('keyUsage.cost') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(m, i) in modelStats"
                    :key="i"
                    class="border-b border-gray-100 last:border-b-0 dark:border-neutral-800/60"
                  >
                    <td class="px-4 py-3 text-sm font-medium whitespace-nowrap text-gray-900 dark:text-neutral-100">{{ m.model || '-' }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(m.requests) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(m.input_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(m.output_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(m.cache_creation_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(m.cache_read_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right text-gray-800 dark:text-neutral-200">{{ fmtNum(m.total_tokens) }}</td>
                    <td class="px-4 py-3 text-sm tabular-nums text-right font-medium text-gray-900 dark:text-neutral-100">{{ usd(m.actual_cost != null ? m.actual_cost : m.cost) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer (same pattern as HomeView) -->
    <footer class="relative z-10 border-t border-gray-200/50 px-6 py-8 dark:border-neutral-800/60">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-center gap-4 text-center sm:flex-row sm:text-left">
        <p class="text-sm text-gray-600 dark:text-neutral-300">
          &copy; {{ currentYear }} {{ siteName }}. {{ t('home.footer.allRightsReserved') }}
        </p>
        <div class="flex items-center gap-4">
          <a
            v-if="docUrl"
            :href="docUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sm text-gray-600 dark:text-neutral-300 transition-colors hover:text-gray-900 dark:hover:text-white"
          >{{ t('home.docs') }}</a>
          <a
            :href="githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sm text-gray-600 dark:text-neutral-300 transition-colors hover:text-gray-900 dark:hover:text-white"
          >GitHub</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '@/stores'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'

const { t, locale } = useI18n()
const appStore = useAppStore()

// ==================== Site Settings (same as HomeView) ====================

const siteName = computed(() => appStore.cachedPublicSettings?.site_name || appStore.siteName || 'CCF')
const siteLogo = computed(() => appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '')
const docUrl = computed(() => appStore.cachedPublicSettings?.doc_url || appStore.docUrl || '')
const githubUrl = 'https://github.com/Wei-Shaw/sub2api'

// ==================== Theme (same as HomeView) ====================

const isDark = ref(document.documentElement.classList.contains('dark'))

function toggleTheme() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

const currentYear = computed(() => new Date().getFullYear())

// ==================== Key Query State ====================

const apiKey = ref('')
const keyVisible = ref(false)
const isQuerying = ref(false)
const showResults = ref(false)
const showLoading = ref(false)
const showDatePicker = ref(false)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const resultData = ref<any>(null)
const now = ref(new Date())
let resetTimer: ReturnType<typeof setInterval> | null = null

// ==================== Date Range State ====================

type DateRangeKey = 'today' | '7d' | '30d' | 'custom'
const currentRange = ref<DateRangeKey>('today')
const customStartDate = ref('')
const customEndDate = ref('')
const dailyUsageDays = ref<7 | 30 | 90>(30)

const dateRanges = computed(() => [
  { key: 'today' as const, label: t('keyUsage.dateRangeToday') },
  { key: '7d' as const, label: t('keyUsage.dateRange7d') },
  { key: '30d' as const, label: t('keyUsage.dateRange30d') },
  { key: 'custom' as const, label: t('keyUsage.dateRangeCustom') },
])

const dailyUsageOptions = computed(() => [
  { value: 7 as const, label: t('keyUsage.dateRange7d') },
  { value: 30 as const, label: t('keyUsage.dateRange30d') },
  { value: 90 as const, label: t('keyUsage.dateRange90d') },
])

function setDateRange(key: DateRangeKey) {
  currentRange.value = key
  if (key !== 'custom') {
    queryKey()
  }
}

function getDateParams(): string {
  const now = new Date()
  const fmt = (d: Date) => d.toISOString().split('T')[0]
  const params = new URLSearchParams()

  if (currentRange.value === 'custom') {
    if (customStartDate.value && customEndDate.value) {
      params.set('start_date', customStartDate.value)
      params.set('end_date', customEndDate.value)
    }
  } else {
    const end = fmt(now)
    let start: string
    switch (currentRange.value) {
      case 'today': start = end; break
      case '7d': start = fmt(new Date(now.getTime() - 7 * 86400000)); break
      case '30d': start = fmt(new Date(now.getTime() - 30 * 86400000)); break
      default: start = fmt(new Date(now.getTime() - 30 * 86400000))
    }
    params.set('start_date', start)
    params.set('end_date', end)
  }
  params.set('days', String(dailyUsageDays.value))
  params.set('timezone', getBrowserTimezone())
  return params.toString()
}

function setDailyUsageDays(days: 7 | 30 | 90) {
  if (dailyUsageDays.value === days) return
  dailyUsageDays.value = days
  if (resultData.value && apiKey.value.trim()) {
    queryKey()
  }
}

interface QuotaItem {
  title: string
  pct: number | null
  amount: string
  isBalance?: boolean
  resetAt?: string | null
}

function quotaPercent(used?: number | null, limit?: number | null): number | null {
  if (limit == null || used == null || limit <= 0 || used < 0) return null
  if (!Number.isFinite(limit) || !Number.isFinite(used)) return null
  return Math.min(100, Math.round((used / limit) * 100))
}

// ==================== Computed Data ====================

const statusInfo = computed(() => {
  const data = resultData.value
  if (!data) return null

  if (data.mode === 'quota_limited') {
    const isValid = data.isValid !== false
    const statusMap: Record<string, string> = {
      active: 'Active',
      quota_exhausted: 'Quota Exhausted',
      expired: 'Expired',
    }
    return {
      label: t('keyUsage.quotaMode'),
      statusText: statusMap[data.status] || data.status || 'Unknown',
      isActive: isValid && data.status === 'active',
    }
  }

  return {
    label: data.planName || t('keyUsage.walletBalance'),
    statusText: 'Active',
    isActive: true,
  }
})

const quotaItems = computed<QuotaItem[]>(() => {
  const data = resultData.value
  if (!data) return []

  const items: QuotaItem[] = []

  if (data.mode === 'quota_limited') {
    if (data.quota) {
      const pct = quotaPercent(data.quota.used, data.quota.limit)
      items.push({ title: t('keyUsage.totalQuota'), pct, amount: `${usd(data.quota.used)} / ${usd(data.quota.limit)}` })
    }
    if (data.rate_limits) {
      const windowLabels: Record<string, string> = { '5h': t('keyUsage.limit5h'), '1d': t('keyUsage.limitDaily'), '7d': t('keyUsage.limit7d') }
      for (const rl of data.rate_limits) {
        const pct = quotaPercent(rl.used, rl.limit)
        items.push({
          title: windowLabels[rl.window] || rl.window,
          pct,
          amount: `${usd(rl.used)} / ${usd(rl.limit)}`,
          resetAt: rl.reset_at,
        })
      }
    }
  } else {
    if (data.subscription) {
      const sub = data.subscription
      const limits = [
        { label: t('keyUsage.limitDaily'), usage: sub.daily_usage_usd, limit: sub.daily_limit_usd },
        { label: t('keyUsage.limitWeekly'), usage: sub.weekly_usage_usd, limit: sub.weekly_limit_usd },
        { label: t('keyUsage.limitMonthly'), usage: sub.monthly_usage_usd, limit: sub.monthly_limit_usd },
      ]
      for (const l of limits) {
        if (l.limit != null && l.limit > 0) {
          const pct = quotaPercent(l.usage, l.limit)
          items.push({ title: l.label, pct, amount: `${usd(l.usage)} / ${usd(l.limit)}` })
        }
      }
    }
    if (!data.subscription) {
      items.push({ title: t('keyUsage.walletBalance'), pct: null, amount: data.balance == null ? '—' : usd(data.balance), isBalance: true })
    }
  }

  return items
})

const quotaGridClass = computed(() => {
  const len = quotaItems.value.length
  if (len === 1) return 'grid grid-cols-1 max-w-md mx-auto gap-6'
  if (len === 2) return 'grid grid-cols-1 md:grid-cols-2 gap-6'
  return 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
})

interface DetailRow {
  label: string
  value: string
  valueClass: string
}

function getUsageColor(pct: number): string {
  if (pct > 90) return 'text-red-800 dark:text-red-300'
  if (pct > 70) return 'text-amber-800 dark:text-amber-300'
  return 'text-emerald-800 dark:text-emerald-300'
}

const detailRows = computed<DetailRow[]>(() => {
  const data = resultData.value
  if (!data) return []

  const rows: DetailRow[] = []

  if (data.mode === 'quota_limited') {
    if (data.quota) {
      const remainColor = data.quota.remaining <= 0 ? 'text-red-800 dark:text-red-300'
        : data.quota.remaining < data.quota.limit * 0.1 ? 'text-amber-800 dark:text-amber-300'
        : 'text-emerald-800 dark:text-emerald-300'
      rows.push({
        label: t('keyUsage.remainingQuota'), value: usd(data.quota.remaining), valueClass: remainColor,
      })
    }
    if (data.expires_at) {
      const daysLeft = data.days_until_expiry
      let expiryStr = formatDate(data.expires_at)
      if (daysLeft != null) {
        expiryStr += daysLeft > 0 ? ` ${t('keyUsage.daysLeft', { days: daysLeft })}` : daysLeft === 0 ? ` ${t('keyUsage.todayExpires')}` : ''
      }
      rows.push({
        label: t('keyUsage.expiresAt'), value: expiryStr, valueClass: '',
      })
    }
    if (data.rate_limits) {
      const windowMap: Record<string, string> = { '5h': '5H', '1d': locale.value === 'zh' ? '日' : 'D', '7d': '7D' }
      for (const rl of data.rate_limits) {
        const pct = rl.limit > 0 ? (rl.used / rl.limit) * 100 : 0
        let valueStr = `${usd(rl.used)} / ${usd(rl.limit)}`
        const resetStr = formatResetTime(rl.reset_at)
        if (resetStr) {
          valueStr += ` · ${t('common.reset')} ${resetStr}`
        }
        rows.push({
          label: `${t('keyUsage.usedQuota')} (${windowMap[rl.window] || rl.window})`,
          value: valueStr,
          valueClass: getUsageColor(pct),
        })
      }
    }
  } else {
    rows.push({
      label: t('keyUsage.subscriptionType'), value: data.planName || t('keyUsage.walletBalance'), valueClass: '',
    })

    if (data.subscription) {
      const sub = data.subscription
      if (sub.daily_limit_usd > 0) {
        const pct = (sub.daily_usage_usd / sub.daily_limit_usd) * 100
        rows.push({
          label: `${t('keyUsage.usedQuota')} (${locale.value === 'zh' ? '日' : 'D'})`, value: `${usd(sub.daily_usage_usd)} / ${usd(sub.daily_limit_usd)}`, valueClass: getUsageColor(pct),
        })
      }
      if (sub.weekly_limit_usd > 0) {
        const pct = (sub.weekly_usage_usd / sub.weekly_limit_usd) * 100
        rows.push({
          label: `${t('keyUsage.usedQuota')} (${locale.value === 'zh' ? '周' : 'W'})`, value: `${usd(sub.weekly_usage_usd)} / ${usd(sub.weekly_limit_usd)}`, valueClass: getUsageColor(pct),
        })
      }
      if (sub.monthly_limit_usd > 0) {
        const pct = (sub.monthly_usage_usd / sub.monthly_limit_usd) * 100
        rows.push({
          label: `${t('keyUsage.usedQuota')} (${locale.value === 'zh' ? '月' : 'M'})`, value: `${usd(sub.monthly_usage_usd)} / ${usd(sub.monthly_limit_usd)}`, valueClass: getUsageColor(pct),
        })
      }
      if (sub.expires_at) {
        rows.push({
          label: t('keyUsage.subscriptionExpires'), value: formatDate(sub.expires_at), valueClass: '',
        })
      }
    }

    const remainColor = data.remaining != null
      ? (data.remaining <= 0 ? 'text-red-800 dark:text-red-300' : data.remaining < 10 ? 'text-amber-800 dark:text-amber-300' : 'text-emerald-800 dark:text-emerald-300')
      : ''
    rows.push({
      label: t('keyUsage.remainingQuota'), value: data.remaining != null ? usd(data.remaining) : '-', valueClass: remainColor,
    })
  }

  return rows
})

interface StatCell {
  label: string
  value: string
}

const usageStatCells = computed<StatCell[]>(() => {
  const usage = resultData.value?.usage
  if (!usage) return []

  const today = usage.today || {}
  const total = usage.total || {}

  return [
    { label: t('keyUsage.todayRequests'), value: fmtNum(today.requests) },
    { label: t('keyUsage.todayInputTokens'), value: fmtNum(today.input_tokens) },
    { label: t('keyUsage.todayOutputTokens'), value: fmtNum(today.output_tokens) },
    { label: t('keyUsage.todayTokens'), value: fmtNum(today.total_tokens) },
    { label: t('keyUsage.todayCacheCreation'), value: fmtNum(today.cache_creation_tokens) },
    { label: t('keyUsage.todayCacheRead'), value: fmtNum(today.cache_read_tokens) },
    { label: t('keyUsage.todayCost'), value: usd(today.actual_cost) },
    { label: t('keyUsage.rpmTpm'), value: `${fmtNum(usage.rpm)} / ${fmtNum(usage.tpm)}` },
    { label: t('keyUsage.totalRequests'), value: fmtNum(total.requests) },
    { label: t('keyUsage.totalInputTokens'), value: fmtNum(total.input_tokens) },
    { label: t('keyUsage.totalOutputTokens'), value: fmtNum(total.output_tokens) },
    { label: t('keyUsage.totalTokensLabel'), value: fmtNum(total.total_tokens) },
    { label: t('keyUsage.totalCacheCreation'), value: fmtNum(total.cache_creation_tokens) },
    { label: t('keyUsage.totalCacheRead'), value: fmtNum(total.cache_read_tokens) },
    { label: t('keyUsage.totalCost'), value: usd(total.actual_cost) },
    { label: t('keyUsage.avgDuration'), value: usage.average_duration_ms != null ? `${Math.round(usage.average_duration_ms)} ms` : '-' },
  ]
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const modelStats = computed<any[]>(() => resultData.value?.model_stats || [])

interface DailyUsageRow {
  date: string
  requests: number
  input_tokens: number
  output_tokens: number
  cache_read_tokens: number
  cache_write_tokens: number
  cost: number
  actual_cost?: number
}

const dailyUsageRows = computed<DailyUsageRow[]>(() => {
  const rows = resultData.value?.daily_usage
  return Array.isArray(rows) ? rows : []
})

const showDailyUsage = computed(() => Boolean(resultData.value && Array.isArray(resultData.value.daily_usage)))

// ==================== Utility Functions ====================

function usd(value: number | null | undefined): string {
  if (value == null || value < 0 || !Number.isFinite(Number(value))) return '-'
  return '$' + Number(value).toFixed(2)
}

function fmtNum(val: number | null | undefined): string {
  if (val == null || !Number.isFinite(Number(val))) return '-'
  return val.toLocaleString()
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '-'
  const d = new Date(iso)
  const loc = locale.value === 'zh' ? 'zh-CN' : 'en-US'
  return d.toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric' })
}

function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

// ==================== API Query ====================

async function fetchUsage(key: string) {
  const dateParams = getDateParams()
  const url = '/v1/usage' + (dateParams ? '?' + dateParams : '')
  const res = await fetch(url, {
    headers: { 'Authorization': 'Bearer ' + key },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const msg = body?.error?.message || body?.message || `${t('keyUsage.queryFailed')} (${res.status})`
    throw new Error(msg)
  }
  return await res.json()
}

async function queryKey() {
  if (isQuerying.value) return
  const key = apiKey.value.trim()
  if (!key) {
    appStore.showInfo(t('keyUsage.enterApiKey'))
    return
  }

  isQuerying.value = true
  showResults.value = true
  showLoading.value = true
  resultData.value = null

  try {
    const data = await fetchUsage(key)
    resultData.value = data
    showLoading.value = false
    showDatePicker.value = true

    appStore.showSuccess(t('keyUsage.querySuccess'))
  } catch (err) {
    showResults.value = false
    showLoading.value = false
    appStore.showError((err as Error).message || t('keyUsage.queryFailedRetry'))
  } finally {
    isQuerying.value = false
  }
}

// ==================== Lifecycle ====================

function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDark.value = true
    document.documentElement.classList.add('dark')
  }
}

function formatResetTime(resetAt: string | null | undefined): string {
  if (!resetAt) return ''
  const diff = new Date(resetAt).getTime() - now.value.getTime()
  if (!Number.isFinite(diff)) return '—'
  if (diff <= 0) return t('keyUsage.resetNow')
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${mins}m`
  return `${mins}m`
}

onMounted(() => {
  initTheme()
  if (!appStore.publicSettingsLoaded) {
    appStore.fetchPublicSettings()
  }
  resetTimer = setInterval(() => { now.value = new Date() }, 60000)
})

onUnmounted(() => {
  if (resetTimer) clearInterval(resetTimer)
})
</script>

<style scoped>
.usage-page {
  font-family: "Anthropic Serif Web Text Light", Georgia, "Source Han Serif CN", "Songti SC", STSong, serif;
  overflow-wrap: anywhere;
}
.usage-page :is(button, input, select) {
  font-family: inherit;
}
.usage-page :focus-visible {
  outline: 2px solid #1d4ed8;
  outline-offset: 2px;
}
.usage-page [role="region"]:focus-visible {
  outline-offset: -3px;
}
.usage-page table {
  overflow-wrap: normal;
  white-space: nowrap;
}
.dark .usage-page :focus-visible {
  outline-color: #93c5fd;
}
@media (prefers-reduced-transparency: reduce) {
  .usage-page :disabled {
    opacity: 1;
    color: GrayText;
  }
}
@media (prefers-reduced-motion: reduce) {
  .usage-page * {
    transition: none;
    animation: none;
  }
}
@media (prefers-contrast: more) {
  .usage-page :is(button, input, section) {
    border: 1px solid currentColor;
  }
}
</style>
