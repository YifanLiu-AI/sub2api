<template>
  <span :class="iconClass" role="img" :aria-label="platform || 'Platform'">
    {{ platform?.charAt(0).toUpperCase() || '·' }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GroupPlatform } from '@/types'

interface Props {
  platform?: GroupPlatform
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'sm'
})

const sizeClass = computed(() => {
  const sizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  }
  return sizes[props.size] + ' inline-flex shrink-0 items-center justify-center text-xs font-semibold'
})

const iconClass = computed(() => `${sizeClass.value}`)
</script>
