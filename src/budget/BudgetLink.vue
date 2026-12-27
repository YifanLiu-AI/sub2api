<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
const lang = computed(() => {
  const tag = (locale?.value || navigator.language).toLowerCase().split('-')[0]
  return tag === 'zh' || tag === 'ja' ? tag : 'en'
})
</script>

<template>
  <a :href="'/Budget.html#' + lang" target="_blank" rel="noopener noreferrer">
    {{ lang === 'zh' ? '预算试算' : lang === 'ja' ? '予算の試算' : 'Budget planner' }}
  </a>
</template>
