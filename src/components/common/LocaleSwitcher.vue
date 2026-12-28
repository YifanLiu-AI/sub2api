<template>
  <div class="languages" role="group" :aria-label="currentLocaleCode === 'zh' ? '语言' : 'Language'">
    <button
      v-for="loc in availableLocales"
      :key="loc.code"
      type="button"
      :lang="loc.code"
      :aria-pressed="currentLocaleCode === loc.code"
      :disabled="switching"
      @click="switchTo(loc.code)"
    >{{ loc.label }}</button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale } from '@/i18n'

const { locale } = useI18n()
const switching = ref(false)
const currentLocaleCode = computed(() => locale.value)

const availableLocales = [
  { code: 'zh', label: '中文' },
  { code: 'en', label: 'English' },
]

async function switchTo(code: string) {
  if (switching.value || code === currentLocaleCode.value) return
  switching.value = true
  try {
    await setLocale(code as 'zh' | 'en')
  } finally {
    switching.value = false
  }
}
</script>

<style scoped>
.languages {
  display: inline-flex;
  flex-wrap: wrap;
  color: var(--ccf-text);
  border: 1px solid var(--ccf-rule);
  border-radius: .4rem;
}
button { border-radius: .34rem; padding: .42rem .7rem; min-height: 2.4rem; font-size: .93rem }
button[aria-pressed=true] { background: var(--ccf-selected); font-weight: 600 }
button:hover { text-decoration: underline; text-underline-offset: .2em }
@media (forced-colors: active) { button[aria-pressed=true] { color: HighlightText; background: Highlight } }
</style>
