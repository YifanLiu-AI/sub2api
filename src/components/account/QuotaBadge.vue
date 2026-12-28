<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  used: number
  limit: number
  label?: string // 文字前缀，如 "D" / "W"；不传时显示 icon
}>()

const { t } = useI18n()

const badgeClass = computed(() => {
  if (props.used >= props.limit) {
    return 'bg-[#bf616a] text-white dark:bg-[#bf616a]/12 dark:text-[#bf616a]'
  }
  if (props.used >= props.limit * 0.8) {
    return 'bg-[#ebcb8b] text-neutral-900 dark:bg-[#ebcb8b]/12 dark:text-[#ebcb8b]'
  }
  return 'bg-[#a3be8c] text-neutral-800 dark:bg-[#a3be8c]/15 dark:text-[#a3be8c]'
})

const tooltip = computed(() => {
  if (props.used >= props.limit) {
    return t('admin.accounts.capacity.quota.exceeded')
  }
  return t('admin.accounts.capacity.quota.normal')
})

const fmt = (v: number) => v.toFixed(2)
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1 rounded-md px-1.5 py-px text-[10px] font-medium leading-tight',
      badgeClass
    ]"
    :title="tooltip"
  >
    <span v-if="label" class="font-semibold opacity-70">{{ label }}</span>
    <span v-else class="font-semibold">{{ t('common.total') }}</span>
    <span class="font-mono">${{ fmt(used) }}</span>
    <span class="text-neutral-400 dark:text-neutral-500">/</span>
    <span class="font-mono">${{ fmt(limit) }}</span>
  </span>
</template>
