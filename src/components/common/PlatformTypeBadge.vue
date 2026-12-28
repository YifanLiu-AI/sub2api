<template>
  <div class="inline-flex flex-col gap-0.5 text-xs font-medium">
    <!-- Row 1: Platform + Type -->
    <div class="inline-flex items-center overflow-hidden rounded-md">
      <span :class="['inline-flex items-center gap-1 px-2 py-1', platformClass]">
        <PlatformIcon :platform="platform" size="xs" />
        <span>{{ platformLabel }}</span>
      </span>
      <span :class="['inline-flex items-center gap-1 px-1.5 py-1', typeClass]">
        <span>{{ typeLabel }}</span>
      </span>
    </div>
    <!-- Row 2: Plan type + Privacy mode (only if either exists) -->
    <div v-if="planLabel || privacyBadge" class="inline-flex items-center overflow-hidden rounded-md">
      <span v-if="planLabel" :class="['inline-flex items-center gap-1 px-1.5 py-1', planBadgeClass]">
        <span>{{ planLabel }}</span>
      </span>
      <span
        v-if="privacyBadge"
        :class="['inline-flex items-center gap-1 px-1.5 py-1', privacyBadge.class]"
        :title="privacyBadge.title"
      >

        <span>{{ privacyBadge.label }}</span>
      </span>
    </div>
    <!-- Row 3: Subscription expiration (non-free paid accounts only) -->
    <div v-if="expiresLabel" class="text-[10px] leading-tight text-neutral-400 dark:text-neutral-500 pl-0.5" :title="subscriptionExpiresAt">
      {{ expiresLabel }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AccountPlatform, AccountType } from '@/types'
import PlatformIcon from './PlatformIcon.vue'

const { t } = useI18n()

interface Props {
  platform: AccountPlatform
  type: AccountType
  planType?: string
  privacyMode?: string
  subscriptionExpiresAt?: string
}

const props = defineProps<Props>()

const platformLabel = computed(() => {
  if (props.platform === 'anthropic') return 'Anthropic'
  if (props.platform === 'openai') return 'OpenAI'
  if (props.platform === 'antigravity') return 'Antigravity'
  return 'Gemini'
})

const typeLabel = computed(() => {
  switch (props.type) {
    case 'oauth':
      return 'OAuth'
    case 'setup-token':
      return 'Token'
    case 'apikey':
      return 'Key'
    case 'bedrock':
      return 'AWS'
    case 'service_account':
      return 'Vertex'
    default:
      return props.type
  }
})

const planLabel = computed(() => {
  if (!props.planType) return ''
  const lower = props.planType.toLowerCase()
  switch (lower) {
    case 'plus':
      return 'Plus'
    case 'team':
      return 'Team'
    case 'chatgptpro':
    case 'pro':
      return 'Pro'
    case 'free':
      return 'Free'
    case 'abnormal':
      return t('admin.accounts.subscriptionAbnormal')
    default:
      return props.planType
  }
})

const platformClass = computed(() => {
  if (props.platform === 'anthropic') {
    return 'bg-[#ebcb8b]/15 text-[#d08770] dark:bg-[#ebcb8b]/15 dark:text-[#ebcb8b]'
  }
  if (props.platform === 'openai') {
    return 'bg-[#a3be8c]/15 text-[#a3be8c] dark:bg-[#a3be8c]/15 dark:text-[#a3be8c]'
  }
  if (props.platform === 'antigravity') {
    return 'bg-[#b48ead]/15 text-[#b48ead] dark:bg-[#b48ead]/15 dark:text-[#b48ead]'
  }
  return 'bg-[#81a1c1]/15 text-[#81a1c1] dark:bg-[#81a1c1]/15 dark:text-[#81a1c1]'
})

const typeClass = computed(() => {
  if (props.platform === 'anthropic') {
    return 'bg-[#ebcb8b]/15 text-[#d08770] dark:bg-[#ebcb8b]/15 dark:text-[#ebcb8b]'
  }
  if (props.platform === 'openai') {
    return 'bg-[#a3be8c]/15 text-[#a3be8c] dark:bg-[#a3be8c]/15 dark:text-[#a3be8c]'
  }
  if (props.platform === 'antigravity') {
    return 'bg-[#b48ead]/15 text-[#b48ead] dark:bg-[#b48ead]/15 dark:text-[#b48ead]'
  }
  return 'bg-[#81a1c1]/15 text-[#81a1c1] dark:bg-[#81a1c1]/15 dark:text-[#81a1c1]'
})

const planBadgeClass = computed(() => {
  if (props.planType && props.planType.toLowerCase() === 'abnormal') {
    return 'bg-[#bf616a] text-white dark:bg-[#bf616a]/12 dark:text-[#bf616a]'
  }
  return typeClass.value
})

// Subscription expiration label (non-free only)
const expiresLabel = computed(() => {
  if (!props.subscriptionExpiresAt || !props.planType) return ''
  if (props.planType.toLowerCase() === 'free') return ''
  try {
    const d = new Date(props.subscriptionExpiresAt)
    if (isNaN(d.getTime())) return ''
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${t('admin.accounts.subscriptionExpires')} ${yyyy}-${mm}-${dd}`
  } catch {
    return ''
  }
})

// Privacy badge — shows different states for OpenAI/Antigravity OAuth privacy setting
const privacyBadge = computed(() => {
  if (props.type !== 'oauth' || !props.privacyMode) return null
  // 支持 OpenAI 和 Antigravity 平台
  if (props.platform !== 'openai' && props.platform !== 'antigravity') return null

  switch (props.privacyMode) {
    // OpenAI states
    case 'training_off':
      return { label: 'Private', title: t('admin.accounts.privacyTrainingOff'), class: 'bg-[#a3be8c] text-white dark:bg-[#a3be8c]/12 dark:text-[#a3be8c]' }
    case 'training_set_cf_blocked':
      return { label: 'CF', title: t('admin.accounts.privacyCfBlocked'), class: 'bg-[#ebcb8b] text-neutral-900 dark:bg-[#ebcb8b]/12 dark:text-[#ebcb8b]' }
    case 'training_set_failed':
      return { label: 'Fail', title: t('admin.accounts.privacyFailed'), class: 'bg-[#bf616a] text-white dark:bg-[#bf616a]/12 dark:text-[#bf616a]' }
    // Antigravity states
    case 'privacy_set':
      return { label: 'Private', title: t('admin.accounts.privacyAntigravitySet'), class: 'bg-[#a3be8c] text-white dark:bg-[#a3be8c]/12 dark:text-[#a3be8c]' }
    case 'privacy_set_failed':
      return { label: 'Fail', title: t('admin.accounts.privacyAntigravityFailed'), class: 'bg-[#bf616a] text-white dark:bg-[#bf616a]/12 dark:text-[#bf616a]' }
    default:
      return null
  }
})
</script>
