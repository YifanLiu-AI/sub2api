<template>
  <div class="flex items-center">
    <span
      :class="[
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium',
        statusClass
      ]"
    >
      <!-- Four-square grid icon -->
      <span>{{ $i18n.locale.startsWith('zh') ? '并发' : 'Concurrent' }}</span>
      <span class="font-mono">{{ current }}</span>
      <span class="text-neutral-400 dark:text-neutral-500">/</span>
      <span class="font-mono">{{ max }}</span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  current: number
  max: number
}>()

// Status color based on usage
const statusClass = computed(() => {
  const { current, max } = props

  // Full: red
  if (current >= max && max > 0) {
    return 'bg-[#bf616a] text-white dark:bg-[#bf616a]/12 dark:text-[#bf616a]'
  }
  // In use: yellow
  if (current > 0) {
    return 'bg-[#ebcb8b] text-neutral-900 dark:bg-[#ebcb8b]/12 dark:text-[#ebcb8b]'
  }
  // Idle: gray
  return 'bg-gray-100 text-gray-600 dark:bg-[#1e1e1e] dark:text-neutral-400'
})
</script>
