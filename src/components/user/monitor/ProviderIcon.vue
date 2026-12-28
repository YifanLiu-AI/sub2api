<template>
  <span
    role="img"
    :aria-label="provider || 'Provider'"
    class="inline-flex items-center justify-center font-semibold"
    :style="{width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * .72)}px`}"
  >{{ fallbackText }}</span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Provider } from '@/api/admin/channelMonitor'

const props = withDefaults(defineProps<{
  provider: Provider | string
  size?: number
}>(), {
  size: 20,
})

const fallbackText = computed(() =>
  (props.provider || '?').charAt(0).toUpperCase()
)
</script>
