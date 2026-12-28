<script setup lang="ts">
import BudgetLink from '@/budget/BudgetLink.vue'

defineProps<{ siteName: string }>()

// Preserve the original static figures on the campus landing page.
const year = new Date().getFullYear()

const stats = [
  { value: '99.9%', label: 'Uptime (30d)',      color: '#a3be8c' },
  { value: '<200ms', label: 'Latency p95',       color: '#88c0d0' },
  { value: '10+',   label: 'Models supported',   color: '#81a1c1' },
  { value: '24/7',  label: 'Always online',      color: '#b48ead' },
]

const features = [
  {
    title: 'OpenAI-compatible',
    desc: 'Drop-in replacement. Change one line of code to access all models.',
    icon: 'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5',
    iconBg: 'rgb(129 161 193 / 0.12)',
    iconColor: '#81a1c1',
  },
  {
    title: 'Built for students',
    desc: 'Low barrier to entry. Register and start building immediately.',
    icon: 'M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5',
    iconBg: 'rgb(163 190 140 / 0.12)',
    iconColor: '#a3be8c',
  },
  {
    title: 'All major models',
    desc: 'Claude, GPT-4o, Gemini, DeepSeek, Qwen and more — one endpoint.',
    icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z',
    iconBg: 'rgb(180 142 173 / 0.12)',
    iconColor: '#b48ead',
  },
  {
    title: 'Usage monitoring',
    desc: 'Real-time dashboards for requests, latency, and cost breakdown by model.',
    icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
    iconBg: 'rgb(136 192 208 / 0.12)',
    iconColor: '#88c0d0',
  },
]
</script>

<template>
  <section aria-labelledby="campus-overview" class="px-4 pb-10">
    <h2 id="campus-overview" class="sr-only">Service overview</h2>
    <div class="mx-auto max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div v-for="s in stats" :key="s.label" class="card p-4 text-center">
        <p class="text-xl font-bold" :style="{ color: s.color }">{{ s.value }}</p>
        <p class="mt-0.5 text-xs text-neutral-400">{{ s.label }}</p>
      </div>
    </div>
  </section>

  <section aria-labelledby="campus-features" class="px-4 pb-16">
    <h2 id="campus-features" class="sr-only">Features</h2>
    <div class="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div v-for="f in features" :key="f.title" class="card p-4 flex items-start gap-3">
        <div class="mt-0.5 flex-shrink-0 rounded-lg p-2" :style="{ background: f.iconBg }">
          <svg aria-hidden="true" class="h-4 w-4" :style="{ color: f.iconColor }" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" :d="f.icon" />
          </svg>
        </div>
        <div>
          <h3 class="text-sm font-medium text-neutral-200">{{ f.title }}</h3>
          <p class="mt-0.5 text-xs text-neutral-400 leading-relaxed">{{ f.desc }}</p>
        </div>
      </div>
    </div>
  </section>

  <footer class="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-neutral-800/40 px-4 py-5 text-center text-xs text-neutral-400">
    <span>© {{ year }} {{ siteName }} · Campus · Care · Future</span>
    <BudgetLink class="rounded text-[#88c0d0] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" />
  </footer>
</template>
