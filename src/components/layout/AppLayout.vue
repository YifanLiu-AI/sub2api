<template>
  <div class="app-layout min-h-screen">
    <!-- Sidebar -->
    <AppSidebar />

    <!-- Main Content Area -->
    <div
      class="relative min-h-screen min-w-0"
      :inert="appStore.mobileOpen"
      :class="[sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64']"
    >
      <!-- Header -->
      <AppHeader />

      <!-- Main Content -->
      <main class="min-w-0 p-4 md:p-6 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import '@/styles/onboarding.css'
import { computed, onMounted } from 'vue'
import { useAppStore } from '@/stores'
import { useAuthStore } from '@/stores/auth'
import { useOnboardingTour } from '@/composables/useOnboardingTour'
import { useOnboardingStore } from '@/stores/onboarding'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const appStore = useAppStore()
const authStore = useAuthStore()
const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)
const isAdmin = computed(() => authStore.user?.role === 'admin')

const { replayTour } = useOnboardingTour({
  storageKey: isAdmin.value ? 'admin_guide' : 'user_guide',
  autoStart: false
})

const onboardingStore = useOnboardingStore()

onMounted(() => {
  onboardingStore.setReplayCallback(replayTour)
})

defineExpose({ replayTour })
</script>

<style scoped>
.app-layout {
  --navigation-ink: #1f302b;
  --navigation-muted: #58655f;
  --navigation-paper: #fcfcfa;
  --navigation-line: #d5dad5;
  --navigation-hover: #eef1ed;
  --navigation-active: #dde9e3;
  color: var(--navigation-ink);
  font-family: var(--ccf-serif, Georgia, "Source Han Serif CN", "Songti SC", STSong, serif);
}
.dark .app-layout {
  --navigation-ink: #ecf1ed;
  --navigation-muted: #becac4;
  --navigation-paper: #171c1a;
  --navigation-line: #434d48;
  --navigation-hover: #212c27;
  --navigation-active: #304239;
}
@media (prefers-contrast: more) {
  .app-layout, .dark .app-layout {
    --navigation-muted: var(--navigation-ink);
    --navigation-line: var(--navigation-ink);
  }
}
</style>
