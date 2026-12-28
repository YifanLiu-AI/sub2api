<template>
  <div class="auth-shell relative flex min-h-screen items-center justify-center p-4 sm:p-6">
    <!-- Content Container -->
    <div class="relative z-10 w-full max-w-md">
      <!-- Logo/Brand -->
      <div class="mb-8 text-center">
        <template v-if="settingsLoaded">
          <div
            class="mb-4 inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-neutral-800"
          >
            <img :src="siteLogo || '/logo.png'" alt="" class="h-full w-full object-contain" />
          </div>
          <h1 class="brand-title mb-1.5 text-2xl font-bold tracking-tight">
            {{ siteName }}
          </h1>
          <p class="brand-subtitle text-sm">
            {{ siteSubtitle }}
          </p>
        </template>
      </div>

      <!-- Card Container -->
      <div class="auth-panel rounded-xl p-4 sm:p-8">
        <slot />
      </div>

      <!-- Footer Links -->
      <div class="auth-footer mt-5 text-center text-sm">
        <slot name="footer" />
      </div>

      <!-- Copyright -->
      <div class="mt-6 text-center text-xs text-neutral-700">
        &copy; {{ currentYear }} {{ siteName }}. All rights reserved.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAppStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'

const appStore = useAppStore()

const siteName = computed(() => appStore.siteName || 'CCF')
const siteLogo = computed(() => sanitizeUrl(appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true }))
const siteSubtitle = computed(() => appStore.cachedPublicSettings?.site_subtitle || 'Campus · Care · Future')
const settingsLoaded = computed(() => appStore.publicSettingsLoaded)

const currentYear = computed(() => new Date().getFullYear())

onMounted(() => {
  appStore.fetchPublicSettings()
})
</script>

<style scoped>
.auth-shell { color: var(--ccf-text); background: var(--ccf-paper); overflow-wrap: anywhere }
.brand-title { font-family: var(--ccf-serif) }
.brand-subtitle, .auth-footer, .auth-shell .text-neutral-700 { color: var(--ccf-muted) }
.auth-panel { background: var(--ccf-panel); border: 1px solid var(--ccf-rule) }
.auth-footer :deep(a) { color: var(--ccf-link); text-decoration: underline; text-underline-offset: .2em }
.auth-panel :deep(input) { max-width: 100% }
</style>
