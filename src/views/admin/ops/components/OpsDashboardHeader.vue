<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Select from '@/components/common/Select.vue'
import HelpTooltip from '@/components/common/HelpTooltip.vue'
import BaseDialog from '@/components/common/BaseDialog.vue'
import { adminAPI } from '@/api'
import { opsAPI, type OpsDashboardOverview, type OpsMetricThresholds, type OpsRealtimeTrafficSummary } from '@/api/admin/ops'
import type { OpsRequestDetailsPreset } from './OpsRequestDetailsModal.vue'
import { useAdminSettingsStore } from '@/stores'
import { formatNumber } from '@/utils/format'

type RealtimeWindow = '1min' | '5min' | '30min' | '1h'

interface Props {
  overview?: OpsDashboardOverview | null
  platform: string
  groupId: number | null
  timeRange: string
  queryMode: string
  loading: boolean
  lastUpdated: Date | null
  thresholds?: OpsMetricThresholds | null // 阈值配置
  autoRefreshEnabled?: boolean
  autoRefreshCountdown?: number
  fullscreen?: boolean
  customStartTime?: string | null
  customEndTime?: string | null
}

interface Emits {
  (e: 'update:platform', value: string): void
  (e: 'update:group', value: number | null): void
  (e: 'update:timeRange', value: string): void
  (e: 'update:queryMode', value: string): void
  (e: 'update:customTimeRange', startTime: string, endTime: string): void
  (e: 'refresh'): void
  (e: 'openRequestDetails', preset?: OpsRequestDetailsPreset): void
  (e: 'openErrorDetails', kind: 'request' | 'upstream'): void
  (e: 'openSettings'): void
  (e: 'openAlertRules'): void
  (e: 'enterFullscreen'): void
  (e: 'exitFullscreen'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { t, locale } = useI18n()
const adminSettingsStore = useAdminSettingsStore()

const realtimeWindow = ref<RealtimeWindow>('1min')

const overview = computed(() => props.overview ?? null)
const systemMetrics = computed(() => overview.value?.system_metrics ?? null)

const REALTIME_WINDOW_MINUTES: Record<RealtimeWindow, number> = {
  '1min': 1,
  '5min': 5,
  '30min': 30,
  '1h': 60
}

const TOOLBAR_RANGE_MINUTES: Record<string, number> = {
  '5m': 5,
  '30m': 30,
  '1h': 60,
  '6h': 6 * 60,
  '24h': 24 * 60
}

const availableRealtimeWindows = computed(() => {
  const toolbarMinutes = TOOLBAR_RANGE_MINUTES[props.timeRange] ?? 60
  return (['1min', '5min', '30min', '1h'] as const).filter((w) => REALTIME_WINDOW_MINUTES[w] <= toolbarMinutes)
})

watch(
  () => props.timeRange,
  () => {
    // The realtime window must be inside the toolbar window; reset to keep UX predictable.
    realtimeWindow.value = '1min'
    // Keep realtime traffic consistent with toolbar changes even when the window is already 1min.
    loadRealtimeTrafficSummary()
  }
)

// --- Filters ---

const showCustomTimeRangeDialog = ref(false)
const customStartTimeInput = ref('')
const customEndTimeInput = ref('')

function formatCustomTimeRangeLabel(startTime: string, endTime: string): string {
  const start = new Date(startTime)
  const end = new Date(endTime)
  const formatDate = (d: Date) => {
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const hour = String(d.getHours()).padStart(2, '0')
    const minute = String(d.getMinutes()).padStart(2, '0')
    return `${month}-${day} ${hour}:${minute}`
  }
  return `${formatDate(start)} ~ ${formatDate(end)}`
}

const groups = ref<Array<{ id: number; name: string; platform: string }>>([])

const platformOptions = computed(() => [
  { value: '', label: t('common.all') },
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'antigravity', label: 'Antigravity' }
])

const timeRangeOptions = computed(() => [
  { value: '5m', label: t('admin.ops.timeRange.5m') },
  { value: '30m', label: t('admin.ops.timeRange.30m') },
  { value: '1h', label: t('admin.ops.timeRange.1h') },
  { value: '6h', label: t('admin.ops.timeRange.6h') },
  { value: '24h', label: t('admin.ops.timeRange.24h') },
  {
    value: 'custom',
    label: props.timeRange === 'custom' && props.customStartTime && props.customEndTime
      ? `${t('admin.ops.timeRange.custom')} (${formatCustomTimeRangeLabel(props.customStartTime, props.customEndTime)})`
      : t('admin.ops.timeRange.custom')
  }
])

const queryModeOptions = computed(() => [
  { value: 'auto', label: t('admin.ops.queryMode.auto') },
  { value: 'raw', label: t('admin.ops.queryMode.raw') },
  { value: 'preagg', label: t('admin.ops.queryMode.preagg') }
])

const groupOptions = computed(() => {
  const filtered = props.platform ? groups.value.filter((g) => g.platform === props.platform) : groups.value
  return [{ value: null, label: t('common.all') }, ...filtered.map((g) => ({ value: g.id, label: g.name }))]
})

watch(
  () => props.platform,
  (newPlatform) => {
    if (!newPlatform) return
    const currentGroup = groups.value.find((g) => g.id === props.groupId)
    if (currentGroup && currentGroup.platform !== newPlatform) {
      emit('update:group', null)
    }
  }
)

onMounted(async () => {
  try {
    const list = await adminAPI.groups.getAll()
    groups.value = list.map((g) => ({ id: g.id, name: g.name, platform: g.platform }))
  } catch (e) {
    console.error('[OpsDashboardHeader] Failed to load groups', e)
    groups.value = []
  }
})

function handlePlatformChange(val: string | number | boolean | null) {
  emit('update:platform', String(val || ''))
}

function handleGroupChange(val: string | number | boolean | null) {
  if (val === null || val === '' || typeof val === 'boolean') {
    emit('update:group', null)
    return
  }
  const id = typeof val === 'number' ? val : Number.parseInt(String(val), 10)
  emit('update:group', Number.isFinite(id) && id > 0 ? id : null)
}

function handleTimeRangeChange(val: string | number | boolean | null) {
  const newValue = String(val || '1h')
  if (newValue === 'custom') {
    // 初始化为最近1小时
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    customStartTimeInput.value = oneHourAgo.toISOString().slice(0, 16)
    customEndTimeInput.value = now.toISOString().slice(0, 16)
    showCustomTimeRangeDialog.value = true
  } else {
    emit('update:timeRange', newValue)
  }
}

function handleCustomTimeRangeConfirm() {
  if (!customStartTimeInput.value || !customEndTimeInput.value) return
  const startTime = new Date(customStartTimeInput.value).toISOString()
  const endTime = new Date(customEndTimeInput.value).toISOString()
  // Emit custom time range first so the parent can build correct API params
  // when it reacts to timeRange switching to "custom".
  emit('update:customTimeRange', startTime, endTime)
  emit('update:timeRange', 'custom')
  showCustomTimeRangeDialog.value = false
}

function handleCustomTimeRangeCancel() {
  showCustomTimeRangeDialog.value = false
  // 如果当前不是 custom，不需要做任何事
  // 如果当前是 custom，保持不变
}

function handleQueryModeChange(val: string | number | boolean | null) {
  emit('update:queryMode', String(val || 'auto'))
}

function openDetails(preset?: OpsRequestDetailsPreset) {
  emit('openRequestDetails', preset)
}

function openErrorDetails(kind: 'request' | 'upstream') {
  emit('openErrorDetails', kind)
}

// --- Threshold checking helpers ---
type ThresholdLevel = 'normal' | 'warning' | 'critical'

function getSLAThresholdLevel(slaPercent: number | null): ThresholdLevel {
  if (slaPercent == null) return 'normal'
  const threshold = props.thresholds?.sla_percent_min
  if (threshold == null) return 'normal'

  // SLA is "higher is better":
  // - below threshold => critical
  // - within +0.1% buffer => warning
  const warningBuffer = 0.1

  if (slaPercent < threshold) return 'critical'
  if (slaPercent < threshold + warningBuffer) return 'warning'
  return 'normal'
}

function getTTFTThresholdLevel(ttftMs: number | null): ThresholdLevel {
  if (ttftMs == null) return 'normal'
  const threshold = props.thresholds?.ttft_p99_ms_max
  if (threshold == null) return 'normal'
  if (ttftMs >= threshold) return 'critical'
  if (ttftMs >= threshold * 0.8) return 'warning'
  return 'normal'
}

function getRequestErrorRateThresholdLevel(errorRatePercent: number | null): ThresholdLevel {
  if (errorRatePercent == null) return 'normal'
  const threshold = props.thresholds?.request_error_rate_percent_max
  if (threshold == null) return 'normal'
  if (errorRatePercent >= threshold) return 'critical'
  if (errorRatePercent >= threshold * 0.8) return 'warning'
  return 'normal'
}

function getUpstreamErrorRateThresholdLevel(upstreamErrorRatePercent: number | null): ThresholdLevel {
  if (upstreamErrorRatePercent == null) return 'normal'
  const threshold = props.thresholds?.upstream_error_rate_percent_max
  if (threshold == null) return 'normal'
  if (upstreamErrorRatePercent >= threshold) return 'critical'
  if (upstreamErrorRatePercent >= threshold * 0.8) return 'warning'
  return 'normal'
}

function getThresholdColorClass(level: ThresholdLevel): string {
  switch (level) {
    case 'critical':
      return 'text-red-800 dark:text-red-300'
    case 'warning':
      return 'text-amber-800 dark:text-amber-300'
    default:
      return 'text-emerald-800 dark:text-emerald-300'
  }
}

// --- Realtime / Overview labels ---

function formatCount(value?: number | null): string {
  return typeof value === 'number' && Number.isFinite(value) ? formatNumber(value) : '—'
}

const totalRequestsLabel = computed(() => formatCount(overview.value?.request_count_total))
const totalTokensLabel = computed(() => formatCount(overview.value?.token_consumed))

const realtimeTrafficSummary = ref<OpsRealtimeTrafficSummary | null>(null)
const realtimeTrafficLoading = ref(false)

function makeZeroRealtimeTrafficSummary(): OpsRealtimeTrafficSummary {
  const now = new Date().toISOString()
  return {
    window: realtimeWindow.value,
    start_time: now,
    end_time: now,
    platform: props.platform,
    group_id: props.groupId,
    qps: { current: 0, peak: 0, avg: 0 },
    tps: { current: 0, peak: 0, avg: 0 }
  }
}

async function loadRealtimeTrafficSummary() {
  if (realtimeTrafficLoading.value) return
  if (!adminSettingsStore.opsRealtimeMonitoringEnabled) {
    realtimeTrafficSummary.value = makeZeroRealtimeTrafficSummary()
    return
  }
  realtimeTrafficLoading.value = true
  try {
    const res = await opsAPI.getRealtimeTrafficSummary(realtimeWindow.value, props.platform, props.groupId)
    if (res && res.enabled === false) {
      adminSettingsStore.setOpsRealtimeMonitoringEnabledLocal(false)
    }
    realtimeTrafficSummary.value = res?.summary ?? null
  } catch (err) {
    console.error('[OpsDashboardHeader] Failed to load realtime traffic summary', err)
    realtimeTrafficSummary.value = null
  } finally {
    realtimeTrafficLoading.value = false
  }
}

watch(
  () => [realtimeWindow.value, props.platform, props.groupId] as const,
  () => {
    loadRealtimeTrafficSummary()
  },
  { immediate: true }
)

watch(
  () => adminSettingsStore.opsRealtimeMonitoringEnabled,
  (enabled) => {
    if (!enabled) {
      // Keep UI stable when realtime monitoring is turned off.
      realtimeTrafficSummary.value = makeZeroRealtimeTrafficSummary()
    } else {
      loadRealtimeTrafficSummary()
    }
  },
  { immediate: true }
)

// Realtime traffic refresh follows the parent (OpsDashboard) refresh cadence.
watch(
  () => [props.autoRefreshEnabled, props.autoRefreshCountdown, props.loading] as const,
  ([enabled, countdown, loading]) => {
    if (!enabled) return
    if (loading) return
    // Treat countdown reset (or reaching 0) as a refresh boundary.
    if (countdown === 0) {
      loadRealtimeTrafficSummary()
    }
  }
)

// no-op: parent controls refresh cadence

const displayRealTimeQps = computed(() => {
  const v = realtimeTrafficSummary.value?.qps?.current
  return typeof v === 'number' && Number.isFinite(v) ? v.toFixed(1) : '—'
})

const displayRealTimeTps = computed(() => {
  const v = realtimeTrafficSummary.value?.tps?.current
  return typeof v === 'number' && Number.isFinite(v) ? v.toFixed(1) : '—'
})

const realtimeQpsPeakLabel = computed(() => {
  const v = realtimeTrafficSummary.value?.qps?.peak
  return typeof v === 'number' && Number.isFinite(v) ? v.toFixed(1) : '—'
})
const realtimeTpsPeakLabel = computed(() => {
  const v = realtimeTrafficSummary.value?.tps?.peak
  return typeof v === 'number' && Number.isFinite(v) ? v.toFixed(1) : '—'
})
const realtimeQpsAvgLabel = computed(() => {
  const v = realtimeTrafficSummary.value?.qps?.avg
  return typeof v === 'number' && Number.isFinite(v) ? v.toFixed(1) : '—'
})
const realtimeTpsAvgLabel = computed(() => {
  const v = realtimeTrafficSummary.value?.tps?.avg
  return typeof v === 'number' && Number.isFinite(v) ? v.toFixed(1) : '—'
})

const qpsAvgLabel = computed(() => {
  const v = overview.value?.qps?.avg
  if (typeof v !== 'number' || !Number.isFinite(v)) return '-'
  return v.toFixed(1)
})

const tpsAvgLabel = computed(() => {
  const v = overview.value?.tps?.avg
  if (typeof v !== 'number' || !Number.isFinite(v)) return '-'
  return v.toFixed(1)
})

const slaPercent = computed(() => {
  const v = overview.value?.sla
  if (typeof v !== 'number' || !Number.isFinite(v)) return null
  return v * 100
})

const errorRatePercent = computed(() => {
  const v = overview.value?.error_rate
  if (typeof v !== 'number' || !Number.isFinite(v)) return null
  return v * 100
})

const upstreamErrorRatePercent = computed(() => {
  const v = overview.value?.upstream_error_rate
  if (typeof v !== 'number' || !Number.isFinite(v)) return null
  return v * 100
})

const durationP99Ms = computed(() => overview.value?.duration?.p99_ms ?? null)
const durationP95Ms = computed(() => overview.value?.duration?.p95_ms ?? null)
const durationP90Ms = computed(() => overview.value?.duration?.p90_ms ?? null)
const durationP50Ms = computed(() => overview.value?.duration?.p50_ms ?? null)
const durationAvgMs = computed(() => overview.value?.duration?.avg_ms ?? null)
const durationMaxMs = computed(() => overview.value?.duration?.max_ms ?? null)

const ttftP99Ms = computed(() => overview.value?.ttft?.p99_ms ?? null)
const ttftP95Ms = computed(() => overview.value?.ttft?.p95_ms ?? null)
const ttftP90Ms = computed(() => overview.value?.ttft?.p90_ms ?? null)
const ttftP50Ms = computed(() => overview.value?.ttft?.p50_ms ?? null)
const ttftAvgMs = computed(() => overview.value?.ttft?.avg_ms ?? null)
const ttftMaxMs = computed(() => overview.value?.ttft?.max_ms ?? null)

// --- Health Score & Diagnosis (primary) ---

const isSystemIdle = computed(() => {
  const ov = overview.value
  return ov?.qps?.current === 0 && ov.error_rate === 0
})

const healthScoreValue = computed<number | null>(() => {
  const v = overview.value?.health_score
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const healthScoreClass = computed(() => {
  if (isSystemIdle.value) return 'text-gray-600 dark:text-neutral-300'
  const score = healthScoreValue.value
  if (score == null) return 'text-gray-600 dark:text-neutral-300'
  if (score >= 90) return 'text-emerald-800 dark:text-emerald-300'
  if (score >= 60) return 'text-amber-800 dark:text-amber-300'
  return 'text-red-800 dark:text-red-300'
})

interface DiagnosisItem {
  type: 'critical' | 'warning' | 'info'
  message: string
  impact: string
  action?: string
}

const diagnosisReport = computed<DiagnosisItem[]>(() => {
  const ov = overview.value
  if (!ov) return []

  const report: DiagnosisItem[] = []

  if (isSystemIdle.value) {
    report.push({
      type: 'info',
      message: t('admin.ops.diagnosis.idle'),
      impact: t('admin.ops.diagnosis.idleImpact')
    })
    return report
  }

  // Resource diagnostics (highest priority)
  const sm = ov.system_metrics
  if (sm) {
    if (sm.db_ok === false) {
      report.push({
        type: 'critical',
        message: t('admin.ops.diagnosis.dbDown'),
        impact: t('admin.ops.diagnosis.dbDownImpact'),
        action: t('admin.ops.diagnosis.dbDownAction')
      })
    }
    if (sm.redis_ok === false) {
      report.push({
        type: 'warning',
        message: t('admin.ops.diagnosis.redisDown'),
        impact: t('admin.ops.diagnosis.redisDownImpact'),
        action: t('admin.ops.diagnosis.redisDownAction')
      })
    }

    const cpuPct = sm.cpu_usage_percent ?? 0
    if (cpuPct > 90) {
      report.push({
        type: 'critical',
        message: t('admin.ops.diagnosis.cpuCritical', { usage: cpuPct.toFixed(1) }),
        impact: t('admin.ops.diagnosis.cpuCriticalImpact'),
        action: t('admin.ops.diagnosis.cpuCriticalAction')
      })
    } else if (cpuPct > 80) {
      report.push({
        type: 'warning',
        message: t('admin.ops.diagnosis.cpuHigh', { usage: cpuPct.toFixed(1) }),
        impact: t('admin.ops.diagnosis.cpuHighImpact'),
        action: t('admin.ops.diagnosis.cpuHighAction')
      })
    }

    const memPct = sm.memory_usage_percent ?? 0
    if (memPct > 90) {
      report.push({
        type: 'critical',
        message: t('admin.ops.diagnosis.memoryCritical', { usage: memPct.toFixed(1) }),
        impact: t('admin.ops.diagnosis.memoryCriticalImpact'),
        action: t('admin.ops.diagnosis.memoryCriticalAction')
      })
    } else if (memPct > 85) {
      report.push({
        type: 'warning',
        message: t('admin.ops.diagnosis.memoryHigh', { usage: memPct.toFixed(1) }),
        impact: t('admin.ops.diagnosis.memoryHighImpact'),
        action: t('admin.ops.diagnosis.memoryHighAction')
      })
    }
  }

  const ttftP99 = ov.ttft?.p99_ms ?? 0
  if (ttftP99 > 500) {
    report.push({
      type: 'warning',
      message: t('admin.ops.diagnosis.ttftHigh', { ttft: ttftP99.toFixed(0) }),
      impact: t('admin.ops.diagnosis.ttftHighImpact'),
      action: t('admin.ops.diagnosis.ttftHighAction')
    })
  }

  // Error rate diagnostics (adjusted thresholds)
  const upstreamRatePct = (ov.upstream_error_rate ?? 0) * 100
  if (upstreamRatePct > 5) {
    report.push({
      type: 'critical',
      message: t('admin.ops.diagnosis.upstreamCritical', { rate: upstreamRatePct.toFixed(2) }),
      impact: t('admin.ops.diagnosis.upstreamCriticalImpact'),
      action: t('admin.ops.diagnosis.upstreamCriticalAction')
    })
  } else if (upstreamRatePct > 2) {
    report.push({
      type: 'warning',
      message: t('admin.ops.diagnosis.upstreamHigh', { rate: upstreamRatePct.toFixed(2) }),
      impact: t('admin.ops.diagnosis.upstreamHighImpact'),
      action: t('admin.ops.diagnosis.upstreamHighAction')
    })
  }

  const errorPct = (ov.error_rate ?? 0) * 100
  if (errorPct > 3) {
    report.push({
      type: 'critical',
      message: t('admin.ops.diagnosis.errorHigh', { rate: errorPct.toFixed(2) }),
      impact: t('admin.ops.diagnosis.errorHighImpact'),
      action: t('admin.ops.diagnosis.errorHighAction')
    })
  } else if (errorPct > 0.5) {
    report.push({
      type: 'warning',
      message: t('admin.ops.diagnosis.errorElevated', { rate: errorPct.toFixed(2) }),
      impact: t('admin.ops.diagnosis.errorElevatedImpact'),
      action: t('admin.ops.diagnosis.errorElevatedAction')
    })
  }

  // SLA diagnostics
  const slaPct = slaPercent.value
  if (slaPct != null && slaPct < 90) {
    report.push({
      type: 'critical',
      message: t('admin.ops.diagnosis.slaCritical', { sla: slaPct.toFixed(2) }),
      impact: t('admin.ops.diagnosis.slaCriticalImpact'),
      action: t('admin.ops.diagnosis.slaCriticalAction')
    })
  } else if (slaPct != null && slaPct < 98) {
    report.push({
      type: 'warning',
      message: t('admin.ops.diagnosis.slaLow', { sla: slaPct.toFixed(2) }),
      impact: t('admin.ops.diagnosis.slaLowImpact'),
      action: t('admin.ops.diagnosis.slaLowAction')
    })
  }

  // Health score diagnostics (lowest priority)
  if (healthScoreValue.value != null) {
    if (healthScoreValue.value < 60) {
      report.push({
        type: 'critical',
        message: t('admin.ops.diagnosis.healthCritical', { score: healthScoreValue.value }),
        impact: t('admin.ops.diagnosis.healthCriticalImpact'),
        action: t('admin.ops.diagnosis.healthCriticalAction')
      })
    } else if (healthScoreValue.value < 90) {
      report.push({
        type: 'warning',
        message: t('admin.ops.diagnosis.healthLow', { score: healthScoreValue.value }),
        impact: t('admin.ops.diagnosis.healthLowImpact'),
        action: t('admin.ops.diagnosis.healthLowAction')
      })
    }
  }

  if (report.length === 0 && healthScoreValue.value != null) {
    report.push({
      type: 'info',
      message: t('admin.ops.diagnosis.healthy'),
      impact: t('admin.ops.diagnosis.healthyImpact')
    })
  }

  return report
})

// --- System health (secondary) ---

function formatTimeShort(ts?: string | null): string {
  if (!ts) return '-'
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleTimeString()
}

const cpuPercentValue = computed<number | null>(() => {
  const v = systemMetrics.value?.cpu_usage_percent
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const cpuPercentClass = computed(() => {
  const v = cpuPercentValue.value
  if (v == null) return 'text-gray-900 dark:text-neutral-100'
  if (v >= 95) return 'text-red-800 dark:text-red-300'
  if (v >= 80) return 'text-amber-800 dark:text-amber-300'
  return 'text-emerald-800 dark:text-emerald-300'
})

const memPercentValue = computed<number | null>(() => {
  const v = systemMetrics.value?.memory_usage_percent
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const memPercentClass = computed(() => {
  const v = memPercentValue.value
  if (v == null) return 'text-gray-900 dark:text-neutral-100'
  if (v >= 95) return 'text-red-800 dark:text-red-300'
  if (v >= 85) return 'text-amber-800 dark:text-amber-300'
  return 'text-emerald-800 dark:text-emerald-300'
})

const dbConnActiveValue = computed<number | null>(() => {
  const v = systemMetrics.value?.db_conn_active
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const dbConnIdleValue = computed<number | null>(() => {
  const v = systemMetrics.value?.db_conn_idle
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const dbConnWaitingValue = computed<number | null>(() => {
  const v = systemMetrics.value?.db_conn_waiting
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const dbConnOpenValue = computed<number | null>(() => {
  if (dbConnActiveValue.value == null || dbConnIdleValue.value == null) return null
  return dbConnActiveValue.value + dbConnIdleValue.value
})

const dbMaxOpenConnsValue = computed<number | null>(() => {
  const v = systemMetrics.value?.db_max_open_conns
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const dbUsagePercent = computed<number | null>(() => {
  if (dbConnOpenValue.value == null || dbMaxOpenConnsValue.value == null || dbMaxOpenConnsValue.value <= 0) return null
  return Math.min(100, Math.max(0, (dbConnOpenValue.value / dbMaxOpenConnsValue.value) * 100))
})

const dbMiddleLabel = computed(() => {
  if (systemMetrics.value?.db_ok === false) return 'FAIL'
  if (dbUsagePercent.value != null) return `${dbUsagePercent.value.toFixed(0)}%`
  if (systemMetrics.value?.db_ok === true) return t('admin.ops.ok')
  return t('admin.ops.noData')
})

const dbMiddleClass = computed(() => {
  if (systemMetrics.value?.db_ok === false) return 'text-red-800 dark:text-red-300'
  if (dbUsagePercent.value != null) {
    if (dbUsagePercent.value >= 90) return 'text-red-800 dark:text-red-300'
    if (dbUsagePercent.value >= 70) return 'text-amber-800 dark:text-amber-300'
    return 'text-emerald-800 dark:text-emerald-300'
  }
  if (systemMetrics.value?.db_ok === true) return 'text-emerald-800 dark:text-emerald-300'
  return 'text-gray-900 dark:text-neutral-100'
})

const redisConnTotalValue = computed<number | null>(() => {
  const v = systemMetrics.value?.redis_conn_total
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const redisConnIdleValue = computed<number | null>(() => {
  const v = systemMetrics.value?.redis_conn_idle
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const redisConnActiveValue = computed<number | null>(() => {
  if (redisConnTotalValue.value == null || redisConnIdleValue.value == null) return null
  return Math.max(redisConnTotalValue.value - redisConnIdleValue.value, 0)
})

const redisPoolSizeValue = computed<number | null>(() => {
  const v = systemMetrics.value?.redis_pool_size
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const redisUsagePercent = computed<number | null>(() => {
  if (redisConnTotalValue.value == null || redisPoolSizeValue.value == null || redisPoolSizeValue.value <= 0) return null
  return Math.min(100, Math.max(0, (redisConnTotalValue.value / redisPoolSizeValue.value) * 100))
})

const redisMiddleLabel = computed(() => {
  if (systemMetrics.value?.redis_ok === false) return 'FAIL'
  if (redisUsagePercent.value != null) return `${redisUsagePercent.value.toFixed(0)}%`
  if (systemMetrics.value?.redis_ok === true) return t('admin.ops.ok')
  return t('admin.ops.noData')
})

const redisMiddleClass = computed(() => {
  if (systemMetrics.value?.redis_ok === false) return 'text-red-800 dark:text-red-300'
  if (redisUsagePercent.value != null) {
    if (redisUsagePercent.value >= 90) return 'text-red-800 dark:text-red-300'
    if (redisUsagePercent.value >= 70) return 'text-amber-800 dark:text-amber-300'
    return 'text-emerald-800 dark:text-emerald-300'
  }
  if (systemMetrics.value?.redis_ok === true) return 'text-emerald-800 dark:text-emerald-300'
  return 'text-gray-900 dark:text-neutral-100'
})

const goroutineCountValue = computed<number | null>(() => {
  const v = systemMetrics.value?.goroutine_count
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})

const goroutinesWarnThreshold = 8_000
const goroutinesCriticalThreshold = 15_000

const goroutineStatus = computed<'ok' | 'warning' | 'critical' | 'unknown'>(() => {
  const n = goroutineCountValue.value
  if (n == null) return 'unknown'
  if (n >= goroutinesCriticalThreshold) return 'critical'
  if (n >= goroutinesWarnThreshold) return 'warning'
  return 'ok'
})

const goroutineStatusLabel = computed(() => {
  switch (goroutineStatus.value) {
    case 'ok':
      return t('admin.ops.ok')
    case 'warning':
      return t('common.warning')
    case 'critical':
      return t('common.critical')
    default:
      return t('admin.ops.noData')
  }
})

const goroutineStatusClass = computed(() => {
  switch (goroutineStatus.value) {
    case 'ok':
      return 'text-emerald-800 dark:text-emerald-300'
    case 'warning':
      return 'text-amber-800 dark:text-amber-300'
    case 'critical':
      return 'text-red-800 dark:text-red-300'
    default:
      return 'text-gray-900 dark:text-neutral-100'
  }
})

const jobHeartbeats = computed(() => overview.value?.job_heartbeats ?? [])

const jobsStatus = computed<'ok' | 'warn' | 'unknown'>(() => {
  const list = jobHeartbeats.value
  if (!list.length) return 'unknown'
  for (const hb of list) {
    if (!hb) continue
    if (hb.last_error_at && (!hb.last_success_at || hb.last_error_at > hb.last_success_at)) return 'warn'
  }
  return 'ok'
})

const jobsWarnCount = computed(() => {
  let warn = 0
  for (const hb of jobHeartbeats.value) {
    if (!hb) continue
    if (hb.last_error_at && (!hb.last_success_at || hb.last_error_at > hb.last_success_at)) warn++
  }
  return warn
})

const jobsStatusLabel = computed(() => {
  switch (jobsStatus.value) {
    case 'ok':
      return t('admin.ops.ok')
    case 'warn':
      return t('common.warning')
    default:
      return t('admin.ops.noData')
  }
})

const jobsStatusClass = computed(() => {
  switch (jobsStatus.value) {
    case 'ok':
      return 'text-emerald-800 dark:text-emerald-300'
    case 'warn':
      return 'text-amber-800 dark:text-amber-300'
    default:
      return 'text-gray-900 dark:text-neutral-100'
  }
})

const showJobsDetails = ref(false)

function openJobsDetails() {
  showJobsDetails.value = true
}

function handleToolbarRefresh() {
  loadRealtimeTrafficSummary()
  emit('refresh')
}
</script>

<template>
  <div :class="['ops-header flex min-w-0 flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 text-gray-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100', props.fullscreen ? 'sm:p-8' : 'sm:p-6']">
    <!-- Top Toolbar -->
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4 dark:border-neutral-800/60">
      <div>
        <h1 class="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-neutral-100">
          {{ t('admin.ops.title') }}
        </h1>

        <div v-if="!props.fullscreen" class="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-neutral-300">
          <span role="status">
            {{ props.loading ? t('admin.ops.loadingText') : t('admin.ops.ready') }}
          </span>

          <span>·</span>
          <span>{{ t('common.refresh') }}: {{ props.lastUpdated ? props.lastUpdated.toLocaleString(locale, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\//g, '-') : t('common.unknown') }}</span>

          <template v-if="props.autoRefreshEnabled && props.autoRefreshCountdown !== undefined">
            <span>·</span>
            <span>{{ locale === 'zh' ? '下次刷新' : 'Next refresh' }} {{ props.autoRefreshCountdown }} s</span>
          </template>
        </div>
      </div>

      <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2">
        <template v-if="!props.fullscreen">
          <Select
            :model-value="platform"
            :options="platformOptions"
            class="w-full sm:w-[140px]"
            @update:model-value="handlePlatformChange"
          />

          <Select
            :model-value="groupId"
            :options="groupOptions"
            class="w-full sm:w-[160px]"
            @update:model-value="handleGroupChange"
          />

          <Select
            :model-value="timeRange"
            :options="timeRangeOptions"
            class="relative w-full sm:w-[150px]"
            @update:model-value="handleTimeRangeChange"
          />
        </template>

        <Select
          v-if="false"
          :model-value="queryMode"
          :options="queryModeOptions"
          class="relative w-full sm:w-[170px]"
          @update:model-value="handleQueryModeChange"
        />

        <button
          v-if="!props.fullscreen"
          type="button"
          class="min-h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium hover:bg-gray-100 disabled:opacity-70 dark:border-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700"
          :disabled="loading"
          :title="t('common.refresh')"
          @click="handleToolbarRefresh"
        >
          {{ loading ? t('admin.ops.loadingText') : t('common.refresh') }}
        </button>

        <!-- Alert Rules Button (hidden in fullscreen) -->
        <button
          v-if="!props.fullscreen"
          type="button"
          class="min-h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium hover:bg-gray-100 disabled:opacity-70 dark:border-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700"
          :title="t('admin.ops.alertRules.title')"
          @click="emit('openAlertRules')"
        >
          {{ t('admin.ops.alertRules.manage') }}
        </button>

        <!-- Settings Button (hidden in fullscreen) -->
        <button
          v-if="!props.fullscreen"
          type="button"
          class="min-h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium hover:bg-gray-100 disabled:opacity-70 dark:border-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700"
          :title="t('admin.ops.settings.title')"
          @click="emit('openSettings')"
        >
          {{ t('common.settings') }}
        </button>

        <!-- Enter Fullscreen Button (hidden in fullscreen mode) -->
        <button
          v-if="!props.fullscreen"
          type="button"
          class="min-h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium hover:bg-gray-100 disabled:opacity-70 dark:border-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-700"
          :title="t('admin.ops.fullscreen.enter')"
          @click="emit('enterFullscreen')"
        >
          {{ t('admin.ops.fullscreen.enter') }}
        </button>
      </div>
    </div>

    <div v-if="overview" class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left: Health + Realtime -->
      <div :class="['rounded-2xl bg-gray-50 dark:bg-[#0d0d0d] lg:col-span-5', props.fullscreen ? 'p-6' : 'p-4']">
        <div class="health-layout">
          <section class="min-w-0 py-2">
            <h2 class="flex items-center gap-1 text-sm font-semibold">
              {{ t('admin.ops.healthCondition') }}
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.healthHelp')" />
            </h2>
            <p v-if="isSystemIdle" class="mt-2 text-lg font-semibold">{{ t('admin.ops.idleStatus') }}</p>
            <p v-else-if="healthScoreValue == null" class="mt-2 text-sm">{{ t('admin.ops.noData') }}</p>
            <template v-else>
              <p class="mt-2 flex flex-wrap items-baseline gap-2" :class="healthScoreClass">
                <strong :class="props.fullscreen ? 'text-4xl' : 'text-3xl'">{{ healthScoreValue }}</strong>
                <span>/ 100</span>
                <span class="text-sm font-semibold">
                  {{ healthScoreValue >= 90 ? t('admin.ops.healthyStatus') : t('admin.ops.riskyStatus') }}
                </span>
              </p>
              <meter
                class="mt-1 block w-full"
                :aria-label="t('admin.ops.healthCondition')"
                min="0"
                low="60"
                high="90"
                max="100"
                optimum="100"
                :value="healthScoreValue"
              >{{ healthScoreValue }} / 100</meter>
            </template>

            <details v-if="diagnosisReport.length" class="mt-2 text-sm">
              <summary class="cursor-pointer py-2 font-medium">{{ t('admin.ops.diagnosis.title') }}</summary>
              <ul class="space-y-3">
                <li v-for="(item, idx) in diagnosisReport" :key="idx">
                  <p class="font-semibold">
                    {{ t('common.' + item.type) }} · {{ item.message }}
                  </p>
                  <p class="mt-1 text-gray-600 dark:text-neutral-300">{{ item.impact }}</p>
                  <p v-if="item.action" class="mt-1">{{ item.action }}</p>
                </li>
              </ul>
              <p class="mt-2 text-xs text-gray-600 dark:text-neutral-300">{{ t('admin.ops.diagnosis.footer') }}</p>
            </details>
          </section>

          <!-- 2) Realtime Traffic -->
          <div class="min-w-0 py-2">
            <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <h2 class="text-sm font-semibold">{{ t('admin.ops.realtime.title') }}</h2>
                <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.qps')" />
              </div>

              <!-- Time Window Selector -->
              <div class="flex flex-wrap gap-1">
                <button
                  v-for="window in availableRealtimeWindows"
                  :key="window"
                  type="button"
                  :aria-pressed="realtimeWindow === window"
                  class="rounded border border-gray-300 px-2 py-1.5 text-xs font-medium dark:border-neutral-600"
                  :class="realtimeWindow === window
                    ? 'bg-gray-800 text-white dark:bg-gray-100 dark:text-gray-900'
                    : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-700'"
                  @click="realtimeWindow = window"
                >
                  {{ window }}
                </button>
              </div>
            </div>

            <p v-if="!adminSettingsStore.opsRealtimeMonitoringEnabled" class="text-sm">{{ t('common.disabled') }}</p>
            <p v-else-if="!realtimeTrafficSummary" role="status" class="text-sm">
              {{ realtimeTrafficLoading ? t('admin.ops.loadingText') : t('admin.ops.noData') }}
            </p>
            <div v-else :class="props.fullscreen ? 'space-y-4' : 'space-y-3'">
              <!-- Row 1: Current -->
              <div>
                <div class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.current') }}</div>
                <div class="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                  <div class="flex flex-wrap items-baseline gap-1.5">
                    <span :class="[props.fullscreen ? 'text-4xl' : 'text-xl sm:text-2xl', 'font-bold text-gray-900 dark:text-neutral-100']">{{ displayRealTimeQps }}</span>
                    <span :class="[props.fullscreen ? 'text-sm' : 'text-xs', 'font-bold text-gray-600 dark:text-neutral-300']">QPS</span>
                  </div>
                  <div class="flex flex-wrap items-baseline gap-1.5">
                    <span :class="[props.fullscreen ? 'text-4xl' : 'text-xl sm:text-2xl', 'font-bold text-gray-900 dark:text-neutral-100']">{{ displayRealTimeTps }}</span>
                    <span :class="[props.fullscreen ? 'text-sm' : 'text-xs', 'font-bold text-gray-600 dark:text-neutral-300']">{{ t('admin.ops.tps') }}</span>
                  </div>
                </div>
              </div>

              <!-- Row 2: Peak + Average -->
              <div class="grid grid-cols-2 gap-3">
                <!-- Peak -->
                <div>
                  <div class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.peak') }}</div>
                  <div :class="[props.fullscreen ? 'text-base' : 'text-sm', 'mt-1 space-y-0.5 font-medium text-gray-600 dark:text-neutral-300']">
                    <div class="flex flex-wrap items-baseline gap-1.5">
                      <span class="font-bold text-gray-900 dark:text-neutral-100">{{ realtimeQpsPeakLabel }}</span>
                      <span class="text-xs">QPS</span>
                    </div>
                    <div class="flex flex-wrap items-baseline gap-1.5">
                      <span class="font-bold text-gray-900 dark:text-neutral-100">{{ realtimeTpsPeakLabel }}</span>
                      <span class="text-xs">{{ t('admin.ops.tps') }}</span>
                    </div>
                  </div>
                </div>

                <!-- Average -->
                <div>
                  <div class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.average') }}</div>
                  <div :class="[props.fullscreen ? 'text-base' : 'text-sm', 'mt-1 space-y-0.5 font-medium text-gray-600 dark:text-neutral-300']">
                    <div class="flex flex-wrap items-baseline gap-1.5">
                      <span class="font-bold text-gray-900 dark:text-neutral-100">{{ realtimeQpsAvgLabel }}</span>
                      <span class="text-xs">QPS</span>
                    </div>
                    <div class="flex flex-wrap items-baseline gap-1.5">
                      <span class="font-bold text-gray-900 dark:text-neutral-100">{{ realtimeTpsAvgLabel }}</span>
                      <span class="text-xs">{{ t('admin.ops.tps') }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Request metrics -->
      <div class="metric-layout lg:col-span-7">
        <!-- Card 1: Requests -->
        <div class="rounded-2xl bg-gray-50 p-4 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <div class="flex items-center gap-1">
              <span class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.requestsTitle') }}</span>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.totalRequests')" />
            </div>
            <button
              v-if="!props.fullscreen"
              class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300"
              type="button"
              @click="openDetails({ title: t('admin.ops.requestDetails.title') })"
            >
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>
          <div class="mt-2 space-y-2 text-xs">
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.requests') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ totalRequestsLabel }}</span>
            </div>
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.tokens') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ totalTokensLabel }}</span>
            </div>
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.avgQps') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ qpsAvgLabel }}</span>
            </div>
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.avgTps') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ tpsAvgLabel }}</span>
            </div>
          </div>
        </div>

        <!-- Card 2: SLA -->
        <div class="rounded-2xl bg-gray-50 p-4 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.sla') }}</span>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.sla')" />
            </div>
            <button
              v-if="!props.fullscreen"
              class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300"
              type="button"
              @click="openDetails({ title: t('admin.ops.requestDetails.title'), kind: 'error' })"
            >
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>
          <div class="mt-2 text-3xl font-bold" :class="slaPercent == null ? '' : getThresholdColorClass(getSLAThresholdLevel(slaPercent))">
            {{ slaPercent == null ? '—' : `${slaPercent.toFixed(3)}%` }}
          </div>
          <template v-if="slaPercent != null">
            <meter
              class="mt-2 block w-full"
              min="0"
              max="100"
              :value="slaPercent"
              :aria-label="t('admin.ops.sla')"
            >{{ slaPercent.toFixed(3) }}%</meter>
            <span v-if="getSLAThresholdLevel(slaPercent) !== 'normal'" class="text-sm font-semibold">
              {{ t('common.' + getSLAThresholdLevel(slaPercent)) }}
            </span>
          </template>
          <div class="mt-3 text-xs">
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.exceptions') }}:</span>
              <span class="font-bold text-red-800 dark:text-red-300">
                {{ overview.request_count_sla == null || overview.success_count == null ? '—' : formatCount(overview.request_count_sla - overview.success_count) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Card 3: Request Errors -->
        <div class="rounded-2xl bg-gray-50 p-4 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <div class="flex items-center gap-1">
              <span class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.requestErrors') }}</span>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.errors')" />
            </div>
            <button v-if="!props.fullscreen" class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300" type="button" @click="openErrorDetails('request')">
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>
          <div class="mt-2 text-3xl font-bold" :class="errorRatePercent == null ? '' : getThresholdColorClass(getRequestErrorRateThresholdLevel(errorRatePercent))">
            {{ errorRatePercent == null ? '-' : `${errorRatePercent.toFixed(2)}%` }}
          </div>
          <div class="mt-3 space-y-1 text-xs">
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.errorCount') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ formatCount(overview.error_count_sla) }}</span>
            </div>
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.businessLimited') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ formatCount(overview.business_limited_count) }}</span>
            </div>
          </div>
        </div>

        <!-- Card 4: Request Duration -->
        <div class="rounded-2xl bg-gray-50 p-4 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <div class="flex items-center gap-1">
              <span class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.latencyDuration') }}</span>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.latency')" />
            </div>
            <button
              v-if="!props.fullscreen"
              class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300"
              type="button"
              @click="openDetails({ title: t('admin.ops.latencyDuration'), sort: 'duration_desc' })"
            >
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>
          <div class="mt-2 flex flex-wrap items-baseline gap-2">
            <div class="text-3xl font-bold text-gray-900 dark:text-neutral-100">
              {{ durationP99Ms ?? '-' }}
            </div>
            <span class="text-xs font-bold text-gray-600 dark:text-neutral-300">ms (P99)</span>
          </div>
          <div class="mt-3 grid grid-cols-1 gap-x-3 gap-y-1 text-xs 2xl:grid-cols-2">
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">P95:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ durationP95Ms ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">P90:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ durationP90Ms ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">P50:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ durationP50Ms ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">Avg:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ durationAvgMs ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">Max:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ durationMaxMs ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
          </div>
        </div>

        <!-- Card 5: TTFT -->
        <div class="rounded-2xl bg-gray-50 p-4 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <div class="flex items-center gap-1">
              <span class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">TTFT</span>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.ttft')" />
            </div>
            <button
              v-if="!props.fullscreen"
              class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300"
              type="button"
              @click="openDetails({ title: t('admin.ops.ttftLabel'), sort: 'duration_desc' })"
            >
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>
          <div class="mt-2 flex flex-wrap items-baseline gap-2">
            <div class="text-3xl font-bold" :class="ttftP99Ms == null ? '' : getThresholdColorClass(getTTFTThresholdLevel(ttftP99Ms))">
              {{ ttftP99Ms ?? '-' }}
            </div>
            <span class="text-xs font-bold text-gray-600 dark:text-neutral-300">ms (P99)</span>
          </div>
          <div class="mt-3 grid grid-cols-1 gap-x-3 gap-y-1 text-xs 2xl:grid-cols-2">
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">P95:</span>
              <span class="font-bold" :class="ttftP95Ms == null ? '' : getThresholdColorClass(getTTFTThresholdLevel(ttftP95Ms))">{{ ttftP95Ms ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">P90:</span>
              <span class="font-bold" :class="ttftP90Ms == null ? '' : getThresholdColorClass(getTTFTThresholdLevel(ttftP90Ms))">{{ ttftP90Ms ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">P50:</span>
              <span class="font-bold" :class="ttftP50Ms == null ? '' : getThresholdColorClass(getTTFTThresholdLevel(ttftP50Ms))">{{ ttftP50Ms ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">Avg:</span>
              <span class="font-bold" :class="ttftAvgMs == null ? '' : getThresholdColorClass(getTTFTThresholdLevel(ttftAvgMs))">{{ ttftAvgMs ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
            <div class="flex flex-wrap items-baseline gap-1 whitespace-nowrap">
              <span class="text-gray-600 dark:text-neutral-300">Max:</span>
              <span class="font-bold" :class="ttftMaxMs == null ? '' : getThresholdColorClass(getTTFTThresholdLevel(ttftMaxMs))">{{ ttftMaxMs ?? '-' }}</span>
              <span class="text-gray-600 dark:text-neutral-300">ms</span>
            </div>
          </div>
        </div>

        <!-- Card 6: Upstream Errors -->
        <div class="rounded-2xl bg-gray-50 p-4 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <div class="flex items-center gap-1">
              <span class="text-xs font-bold uppercase text-gray-600 dark:text-neutral-300">{{ t('admin.ops.upstreamErrors') }}</span>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.upstreamErrors')" />
            </div>
            <button v-if="!props.fullscreen" class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300" type="button" @click="openErrorDetails('upstream')">
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>
          <div class="mt-2 text-3xl font-bold" :class="upstreamErrorRatePercent == null ? '' : getThresholdColorClass(getUpstreamErrorRateThresholdLevel(upstreamErrorRatePercent))">
            {{ upstreamErrorRatePercent == null ? '-' : `${upstreamErrorRatePercent.toFixed(2)}%` }}
          </div>
          <div class="mt-3 space-y-1 text-xs">
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">{{ t('admin.ops.errorCountExcl429529') }}:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">{{ formatCount(overview.upstream_error_count_excl_429_529) }}</span>
            </div>
            <div class="flex flex-wrap justify-between gap-x-2">
              <span class="text-gray-600 dark:text-neutral-300">429/529:</span>
              <span class="font-bold text-gray-900 dark:text-neutral-100">
                {{ overview.upstream_429_count == null || overview.upstream_529_count == null ? '—' : formatCount(overview.upstream_429_count + overview.upstream_529_count) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <p v-else role="status" class="text-sm text-gray-600 dark:text-neutral-300">
      {{ props.loading ? t('admin.ops.loadingText') : t('admin.ops.noData') }}
    </p>

    <!-- Integrated: System health (cards) -->
    <div v-if="overview" class="mt-2 border-t border-gray-100 pt-4 dark:border-neutral-800/60">
      <div class="system-layout">
        <!-- CPU -->
        <div class="rounded-xl bg-gray-50 p-3 dark:bg-[#0d0d0d]">
          <div class="flex items-center gap-1">
            <div class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300">CPU</div>
            <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.cpu')" />
          </div>
          <div class="mt-1 text-lg font-bold" :class="cpuPercentClass">
            {{ cpuPercentValue == null ? '-' : `${cpuPercentValue.toFixed(1)}%` }}
          </div>
          <div v-if="!props.fullscreen" class="mt-1 text-xs text-gray-600 dark:text-neutral-300">
            {{ t('common.warning') }} 80% · {{ t('common.critical') }} 95%
          </div>
        </div>

        <!-- MEM -->
        <div class="rounded-xl bg-gray-50 p-3 dark:bg-[#0d0d0d]">
          <div class="flex items-center gap-1">
            <div class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('admin.ops.memory') }}</div>
            <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.memory')" />
          </div>
          <div class="mt-1 text-lg font-bold" :class="memPercentClass">
            {{ memPercentValue == null ? '-' : `${memPercentValue.toFixed(1)}%` }}
          </div>
          <div v-if="!props.fullscreen" class="mt-1 text-xs text-gray-600 dark:text-neutral-300">
            {{
              systemMetrics?.memory_used_mb == null || systemMetrics?.memory_total_mb == null
                ? '-'
                : `${formatNumber(systemMetrics.memory_used_mb)} / ${formatNumber(systemMetrics.memory_total_mb)} MB`
            }}
          </div>
        </div>

        <!-- DB -->
        <div class="rounded-xl bg-gray-50 p-3 dark:bg-[#0d0d0d]">
          <div class="flex items-center gap-1">
            <div class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('admin.ops.db') }}</div>
            <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.db')" />
          </div>
          <div class="mt-1 text-lg font-bold" :class="dbMiddleClass">
            {{ dbMiddleLabel }}
          </div>
          <div v-if="!props.fullscreen" class="mt-1 text-xs text-gray-600 dark:text-neutral-300">
            {{ t('admin.ops.conns') }} {{ dbConnOpenValue ?? '-' }} / {{ dbMaxOpenConnsValue ?? '-' }}
            · {{ t('admin.ops.active') }} {{ dbConnActiveValue ?? '-' }}
            · {{ t('admin.ops.idle') }} {{ dbConnIdleValue ?? '-' }}
            <span v-if="dbConnWaitingValue != null"> · {{ t('admin.ops.waiting') }} {{ dbConnWaitingValue }} </span>
          </div>
        </div>

        <!-- Redis -->
        <div class="rounded-xl bg-gray-50 p-3 dark:bg-[#0d0d0d]">
          <div class="flex items-center gap-1">
            <div class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300">Redis</div>
            <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.redis')" />
          </div>
          <div class="mt-1 text-lg font-bold" :class="redisMiddleClass">
            {{ redisMiddleLabel }}
          </div>
          <div v-if="!props.fullscreen" class="mt-1 text-xs text-gray-600 dark:text-neutral-300">
            {{ t('admin.ops.conns') }} {{ redisConnTotalValue ?? '-' }} / {{ redisPoolSizeValue ?? '-' }}
            <span v-if="redisConnActiveValue != null"> · {{ t('admin.ops.active') }} {{ redisConnActiveValue }} </span>
            <span v-if="redisConnIdleValue != null"> · {{ t('admin.ops.idle') }} {{ redisConnIdleValue }} </span>
          </div>
        </div>

        <!-- Goroutines -->
        <div class="rounded-xl bg-gray-50 p-3 dark:bg-[#0d0d0d]">
          <div class="flex items-center gap-1">
            <div class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('admin.ops.goroutines') }}</div>
            <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.goroutines')" />
          </div>
          <div class="mt-1 text-lg font-bold" :class="goroutineStatusClass">
            {{ goroutineStatusLabel }}
          </div>
          <div v-if="!props.fullscreen" class="mt-1 text-xs text-gray-600 dark:text-neutral-300">
            {{ t('admin.ops.current') }} <span class="tabular-nums">{{ goroutineCountValue ?? '-' }}</span>
            · {{ t('common.warning') }} <span class="tabular-nums">{{ goroutinesWarnThreshold }}</span>
            · {{ t('common.critical') }} <span class="tabular-nums">{{ goroutinesCriticalThreshold }}</span>
            <span v-if="systemMetrics?.concurrency_queue_depth != null">
              · {{ t('admin.ops.queue') }} <span class="tabular-nums">{{ systemMetrics.concurrency_queue_depth }}</span>
            </span>
          </div>
        </div>

        <!-- Jobs -->
        <div class="rounded-xl bg-gray-50 p-3 dark:bg-[#0d0d0d]">
          <div class="flex flex-wrap items-center justify-between gap-1 gap-2">
            <div class="flex items-center gap-1">
              <div class="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300">{{ t('admin.ops.jobs') }}</div>
              <HelpTooltip v-if="!props.fullscreen" :content="t('admin.ops.tooltips.jobs')" />
            </div>
            <button v-if="!props.fullscreen" class="min-h-8 text-sm font-semibold text-blue-800 hover:underline dark:text-blue-300" type="button" @click="openJobsDetails">
              {{ t('admin.ops.requestDetails.details') }}
            </button>
          </div>

          <div class="mt-1 text-lg font-bold" :class="jobsStatusClass">
            {{ jobsStatusLabel }}
          </div>

          <div v-if="!props.fullscreen" class="mt-1 text-xs text-gray-600 dark:text-neutral-300">
            {{ t('common.total') }} <span class="tabular-nums">{{ jobHeartbeats.length }}</span>
            · {{ t('common.warning') }} <span class="tabular-nums">{{ jobsWarnCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <BaseDialog :show="showJobsDetails" :title="t('admin.ops.jobs')" width="wide" @close="showJobsDetails = false">
      <div v-if="!jobHeartbeats.length" class="text-sm text-gray-600 dark:text-neutral-300">
        {{ t('admin.ops.noData') }}
      </div>
      <div v-else class="ops-header space-y-3">
        <div
          v-for="hb in jobHeartbeats"
          :key="hb.job_name"
          class="rounded-xl border border-gray-100 bg-white p-4 dark:border-neutral-800/60 dark:bg-[#0d0d0d]"
        >
          <div class="flex flex-wrap items-center justify-between gap-1 gap-3">
            <div class="truncate text-sm font-semibold text-gray-900 dark:text-neutral-100">{{ hb.job_name }}</div>
            <div class="flex items-center gap-3 text-xs text-gray-600 dark:text-neutral-300">
              <span v-if="hb.last_duration_ms != null" class="tabular-nums">{{ hb.last_duration_ms }}ms</span>
              <span>{{ formatTimeShort(hb.updated_at) }}</span>
            </div>
          </div>

          <div class="mt-2 grid grid-cols-1 gap-2 text-xs text-gray-600 dark:text-neutral-300 sm:grid-cols-2">
            <div>
              {{ t('admin.ops.lastSuccess') }} <span class="tabular-nums">{{ formatTimeShort(hb.last_success_at) }}</span>
            </div>
            <div>
              {{ t('admin.ops.lastError') }} <span class="tabular-nums">{{ formatTimeShort(hb.last_error_at) }}</span>
            </div>
            <div>
              {{ t('admin.ops.result') }} <span class="tabular-nums">{{ hb.last_result || '-' }}</span>
            </div>
          </div>

          <div
            v-if="hb.last_error"
            class="mt-3 rounded-lg bg-red-50 p-2 text-xs text-red-800 dark:bg-red-950 dark:text-red-200"
          >
            {{ hb.last_error }}
          </div>
        </div>
      </div>
    </BaseDialog>

    <!-- Custom Time Range Dialog -->
    <BaseDialog :show="showCustomTimeRangeDialog" :title="t('admin.ops.timeRange.custom')" width="narrow" @close="handleCustomTimeRangeCancel">
      <div class="ops-header space-y-4">
        <div>
          <label for="ops-range-start" class="block text-sm font-medium text-gray-600 dark:text-neutral-300 mb-1">
            {{ t('admin.ops.customTimeRange.startTime') }}
          </label>
          <input
            id="ops-range-start"
            v-model="customStartTimeInput"
            type="datetime-local"
            class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-neutral-800/60 dark:bg-neutral-800 dark:text-white"
          />
        </div>
        <div>
          <label for="ops-range-end" class="block text-sm font-medium text-gray-600 dark:text-neutral-300 mb-1">
            {{ t('admin.ops.customTimeRange.endTime') }}
          </label>
          <input
            id="ops-range-end"
            v-model="customEndTimeInput"
            type="datetime-local"
            class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-neutral-800/60 dark:bg-neutral-800 dark:text-white"
          />
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <button
            type="button"
            class="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            @click="handleCustomTimeRangeCancel"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            type="button"
            class="rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
            @click="handleCustomTimeRangeConfirm"
          >
            {{ t('common.confirm') }}
          </button>
        </div>
      </div>
    </BaseDialog>
  </div>
</template>

<style scoped>
.ops-header {
  font-family: "Anthropic Serif Web Text Light", Georgia, "Source Han Serif CN", "Songti SC", STSong, serif;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.ops-header :is(button, input, select, summary) {
  font-family: inherit;
}
.ops-header :focus-visible {
  outline: 2px solid #1d4ed8;
  outline-offset: 3px;
}
.health-layout,
.metric-layout,
.system-layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: 1rem;
}
.system-layout {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
}
.dark .ops-header :focus-visible {
  outline-color: #93c5fd;
}
@media (prefers-reduced-transparency: reduce) {
  .ops-header :disabled {
    opacity: 1;
    color: GrayText;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ops-header * {
    animation: none;
    transition: none;
  }
}
@media (prefers-contrast: more) {
  .ops-header :is(button, input, select, summary) {
    border: 1px solid currentColor;
  }
}
</style>
