<template>
  <div v-if="homeContent" class="min-h-screen">
    <iframe
      v-if="isHomeContentUrl" :src="homeContent.trim()" :title="siteName"
      class="h-screen w-full border-0" allowfullscreen
    />
    <div v-else v-html="homeContent" />
  </div>
  <div v-else class="campus">
    <header>
      <div class="identity">
        <img v-if="siteLogo" :src="siteLogo" alt="" width="34" height="34" />
        <div>
          <h1>{{ siteName }}</h1>
          <p v-if="siteSubtitle">{{ siteSubtitle }}</p>
        </div>
      </div>
      <LocaleSwitcher />
    </header>
    <main>
      <nav :aria-label="zh ? '校园服务' : 'Campus services'">
        <router-link :to="isAuthenticated ? dashboardPath : '/login'" class="workspace">
          {{ isAuthenticated ? (zh ? '仪表盘' : 'Dashboard') : (zh ? '登录' : 'Log in') }}
        </router-link>
        <a v-if="docUrl" :href="docUrl" target="_blank" rel="noopener noreferrer">
          {{ zh ? '站点文档' : 'Documentation' }}
        </a>
        <span lang="en">AI for students, by students.</span>
      </nav>
      <CampusOverview :site-name="siteName">
        <section aria-labelledby="python-heading">
          <h2 id="python-heading">{{ zh ? 'Python 调用示例' : 'Example request in Python' }}</h2>
          <pre tabindex="0" aria-labelledby="python-heading"><code>{{ example }}</code></pre>
        </section>
      </CampusOverview>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import CampusOverview from '@/components/home/CampusOverview.vue'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'

const { locale } = useI18n()
const zh = computed(() => locale.value.startsWith('zh'))
const example = `from openai import OpenAI

client = OpenAI(base_url="https://api.ccfuck.me/v1")
response = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Hello!"}],
)`

const authStore = useAuthStore()
const appStore = useAppStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => isAdmin.value ? '/admin/dashboard' : '/dashboard')
const siteLogo = computed(() => appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '')
const siteSubtitle = computed(() => appStore.cachedPublicSettings?.site_subtitle || 'Campus · Care · Future')
const siteName = computed(() => appStore.siteName || 'CCF')
const docUrl = computed(() => appStore.docUrl || '')
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const isHomeContentUrl = computed(() => { const c = homeContent.value.trim(); return c.startsWith('http://') || c.startsWith('https://') })
onMounted(() => {
  authStore.checkAuth()
  if (!appStore.publicSettingsLoaded) appStore.fetchPublicSettings()
})
</script>

<style scoped>
.campus {
  --paper: #fcfcfa;
  --ink: #182721;
  --quiet: #56615b;
  --line: #d5dad5;
  --layer: #f0f3f0;
  --link: #185c4d;
  background: var(--paper);
  color: var(--ink);
  min-height: 100svh;
  padding: clamp(1rem, 4vw, 3.75rem);
  overflow-wrap: anywhere;
}
html.dark .campus {
  --paper: #151918;
  --ink: #ecf1ed;
  --quiet: #bcc9c2;
  --line: #434c48;
  --layer: #202825;
  --link: #9ddac7;
}
header, main { width: min(64rem, 100%); margin-inline: auto }
header, nav, .identity { display: flex; align-items: center; flex-wrap: wrap; gap: 1rem }
header { justify-content: space-between; border-bottom: 1px solid var(--line); padding-bottom: 1.3rem }
.identity > div { min-width: 0 }
.identity img { object-fit: contain }
h1 { font: 600 1.9rem/1.3 var(--ccf-serif) }
p, nav span { font-size: .98rem; color: var(--quiet) }
nav { padding-block: 1.25rem; gap: .75rem 1.25rem }
nav span { margin-inline-start: auto }
a { text-decoration: underline; text-underline-offset: .2em; color: var(--link) }
.workspace { padding: .57rem 1.4rem; color: var(--paper); background: var(--link); border-radius: .4rem; text-decoration: none }
h2 { font-size: 1.15rem; font-weight: 600 }
pre {
  margin-block-start: .85rem; padding: 1.1rem; color: var(--ink); background: var(--layer);
  border-radius: .5rem; font-size: .9rem; line-height: 1.75; overflow: auto; white-space: pre-wrap;
  overflow-wrap: anywhere; tab-size: 4;
}
@media (max-width: 40rem) {
  nav span { flex-basis: 100% }
  nav { align-items: baseline }
  pre { padding: .75rem; font-size: .83rem }
}
@media (prefers-contrast: more) { .campus { --quiet: var(--ink); --line: var(--ink) } }
</style>
