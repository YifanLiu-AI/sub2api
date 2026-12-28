<template>
  <header class="app-header">
    <button
      id="app-nav-button"
      class="header-action lg:hidden"
      type="button"
      aria-controls="app-navigation"
      :aria-expanded="appStore.mobileOpen"
      @click="toggleMobileSidebar"
    >
      {{ locale.startsWith('zh') ? '菜单' : 'Menu' }}
    </button>
    <a
      v-if="docUrl"
      :href="docUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="header-action"
    >
      {{ t('nav.docs') }}
    </a>
    <LocaleSwitcher />
    <button class="header-action" type="button" @click="toggleTheme">
      {{ isDark ? t('nav.lightMode') : t('nav.darkMode') }}
    </button>
    <div v-if="user" class="account-controls">
      <AnnouncementBell />
      <SubscriptionProgressMini class="subscription-summary" />
      <span class="hidden text-sm sm:inline">
        {{ t('common.balance') }} <strong>{{ balance }}</strong>
      </span>
      <div
        ref="dropdownRef"
        class="account"
        @keydown.esc.stop="dismissDropdown"
        @focusout="onFocusOut"
      >
        <button
          ref="accountButton"
          type="button"
          class="account-button"
          :aria-label="t('nav.myAccount')"
          :aria-expanded="dropdownOpen"
          :aria-controls="dropdownOpen ? 'account-options' : undefined"
          @click="toggleDropdown"
        >
          <img :src="avatarUrl" :alt="displayName" class="h-8 w-8 rounded-lg object-cover" />
          <span class="hidden min-w-0 text-left md:block">
            <span class="block truncate">{{ displayName }}</span>
            <span class="muted block text-xs capitalize">{{ user.role }}</span>
          </span>
          <span aria-hidden="true">{{ dropdownOpen ? '−' : '+' }}</span>
        </button>
        <div id="account-options" v-if="dropdownOpen" class="account-options">
          <div class="account-group">
            <div>{{ displayName }}</div>
            <div class="muted">{{ user.email }}</div>
            <div class="sm:hidden">{{ t('common.balance') }} <strong>{{ balance }}</strong></div>
          </div>
          <div class="account-group">
            <router-link :to="getDevPreviewRoute('/profile')" @click="closeDropdown">
              {{ t('nav.profile') }}
            </router-link>
            <router-link :to="getDevPreviewRoute('/keys')" @click="closeDropdown">
              {{ t('nav.apiKeys') }}
            </router-link>
            <a
              v-if="authStore.isAdmin"
              href="https://github.com/Wei-Shaw/sub2api"
              target="_blank"
              rel="noopener noreferrer"
              @click="closeDropdown"
            >
              {{ t('nav.github') }}
            </a>
          </div>
          <div v-if="contactInfo" class="account-group">
            <div class="muted">{{ t('common.contactSupport') }}</div>
            <div>{{ contactInfo }}</div>
          </div>
          <div class="account-group">
            <button v-if="showOnboardingButton" type="button" @click="handleReplayGuide">
              {{ t('onboarding.restartTour') }}
            </button>
            <button type="button" @click="handleLogout">{{ t('nav.logout') }}</button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore, useAuthStore, useOnboardingStore } from '@/stores'
import { getDevPreviewRoute } from '@/utils/devPreview'
import LocaleSwitcher from '@/components/common/LocaleSwitcher.vue'
import SubscriptionProgressMini from '@/components/common/SubscriptionProgressMini.vue'
import AnnouncementBell from '@/components/common/AnnouncementBell.vue'

const router = useRouter()
const { t, locale } = useI18n()
const appStore = useAppStore()
const authStore = useAuthStore()
const onboardingStore = useOnboardingStore()

const isDark = ref(document.documentElement.classList.contains('dark'))

function toggleTheme() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
}

const user = computed(() => authStore.user)
const balance = computed(() => '$' + (user.value?.balance?.toFixed(2) || '0.00'))
const accountButton = ref<HTMLButtonElement>()
const dropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const contactInfo = computed(() => appStore.contactInfo)
const docUrl = computed(() => appStore.docUrl)
const avatarUrl = computed(() => user.value?.avatar_url?.trim() || '/default-avatar.jpg')

// 只在标准模式的管理员下显示新手引导按钮
const showOnboardingButton = computed(() => {
  return !authStore.isSimpleMode && user.value?.role === 'admin'
})

const displayName = computed(() => {
  if (!user.value) return ''
  const raw = user.value.username || user.value.email?.split('@')[0] || ''
  return raw.charAt(0).toUpperCase() + raw.slice(1)
})

function toggleMobileSidebar() {
  appStore.toggleMobileSidebar()
}

function toggleDropdown() {
  dropdownOpen.value = !dropdownOpen.value
}

function closeDropdown() {
  dropdownOpen.value = false
}

function dismissDropdown() {
  if (!dropdownOpen.value) return
  closeDropdown()
  accountButton.value?.focus()
}

function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !dropdownRef.value?.contains(event.relatedTarget)) {
    closeDropdown()
  }
}

async function handleLogout() {
  closeDropdown()
  try {
    await authStore.logout()
  } catch (error) {
    // Ignore logout errors - still redirect to login
    console.error('Logout error:', error)
  }
  await router.push(getDevPreviewRoute('/login'))
}

function handleReplayGuide() {
  closeDropdown()
  onboardingStore.replay()
}

function handleClickOutside(event: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.app-header, .account-controls, .account-button {
  display: flex;
  align-items: center;
  gap: .7rem;
}
.app-header {
  position: sticky;
  top: 0;
  z-index: 30;
  flex-wrap: wrap;
  justify-content: flex-end;
  min-height: 3.5rem;
  padding: .4rem 1.5rem;
  color: var(--navigation-ink);
  background: var(--navigation-paper);
  border-bottom: 1px solid var(--navigation-line);
}
.header-action, .account-button {
  min-height: 2.45rem;
  padding: .4rem .55rem;
  border-radius: .4rem;
}
.header-action:hover, .account-button:hover, .account-button[aria-expanded=true] {
  background: var(--navigation-hover);
}
#app-nav-button { margin-inline-end: auto }
.account-controls {
  min-width: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: .55rem;
}
.account { position: relative; min-width: 0 }
.account-button { max-width: 12rem; padding-block: .22rem }
.account-options {
  position: absolute;
  inset-inline-end: 0;
  top: calc(100% + .5rem);
  width: min(17rem, calc(100vw - 2rem));
  max-height: calc(100vh - 8rem);
  max-height: calc(100dvh - 8rem);
  overflow-y: auto;
  overflow-wrap: anywhere;
  overscroll-behavior: contain;
  border-radius: .6rem;
  border: 1px solid var(--navigation-line);
  color: var(--navigation-ink);
  background: var(--navigation-paper);
}
.account-group { padding: .65rem .85rem }
.account-group + .account-group { border-top: 1px solid var(--navigation-line) }
.account-group :is(a,button) {
  display: block;
  text-align: left;
  width: 100%;
  padding: .5rem .45rem;
  border-radius: .35rem;
}
.account-group :is(a,button):hover { background: var(--navigation-hover) }
.muted { font-size: .88rem; color: var(--navigation-muted) }
.app-header :focus-visible { outline: 2px solid currentColor; outline-offset: 2px }
@media (max-width: 63.99rem) {
  .app-header { padding-inline: .8rem; gap: .3rem .55rem }
  .header-action { padding-inline: .32rem }
  .account-controls { margin-inline-start: auto }
}
@media (max-width: 39.99rem) {
  .app-header { position: relative; font-size: .94rem; gap: .2rem .3rem }
  .account-controls { width: 100% }
  .subscription-summary { position: static }
  .subscription-summary :deep([class*="w-[340px]"]) {
    inset-inline-end: .8rem;
    width: min(21rem, calc(100vw - 1.6rem));
    max-height: min(70dvh, calc(100vh - 8rem));
    overflow-y: auto;
  }
}
</style>
