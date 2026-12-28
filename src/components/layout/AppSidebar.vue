<template>
  <aside
    v-show="desktop || mobileOpen"
    id="app-navigation"
    ref="sidebar"
    class="sidebar"
    :class="sidebarCollapsed ? 'w-[72px]' : 'w-64'"
    :aria-label="menuLabel"
    :aria-modal="!desktop || undefined"
    :role="desktop ? undefined : 'dialog'"
    @keydown="handleSidebarKey"
  >
    <div class="sidebar-header" :class="{ 'sidebar-header-collapsed': sidebarCollapsed }">
      <template v-if="!sidebarCollapsed">
        <img
          v-if="settingsLoaded"
          :src="siteLogo || '/logo.png'"
          alt=""
          class="h-8 w-8 flex-shrink-0 object-contain"
        />
        <div class="sidebar-brand">
          <span class="sidebar-brand-title">{{ siteName }}</span>
        </div>
      </template>
      <button
        v-if="desktop"
        type="button"
        class="sidebar-toggle"
        :aria-expanded="!sidebarCollapsed"
        :aria-label="t(sidebarCollapsed ? 'nav.expand' : 'nav.collapse')"
        :title="t(sidebarCollapsed ? 'nav.expand' : 'nav.collapse')"
        @click="toggleSidebar"
      >
        <img
          v-if="sidebarCollapsed && settingsLoaded"
          :src="siteLogo || '/logo.png'"
          alt=""
          class="h-7 w-7 object-contain"
        />
        <span v-else>{{ sidebarCollapsed ? '»' : '«' }}</span>
      </button>
      <button v-else ref="mobileClose" type="button" class="sidebar-toggle" @click="closeMobile">
        {{ t('common.close') }}
      </button>
    </div>

    <nav class="sidebar-nav" :aria-label="menuLabel">
      <div
        v-for="section in sections"
        :key="section.id"
        class="sidebar-section"
      >
        <h2 v-if="section.id === 'personal'" class="sidebar-section-title">
          {{ sidebarCollapsed ? shortName(t('nav.myAccount')) : t('nav.myAccount') }}
        </h2>
        <template v-for="item in section.items" :key="item.path">
          <template v-if="item.children?.length">
            <button
              type="button"
              class="sidebar-link mb-1 w-full"
              :class="{
                'sidebar-link-active': isGroupActive(item) && !isGroupExpanded(item),
                'sidebar-link-collapsed': sidebarCollapsed
              }"
              :aria-expanded="isGroupExpanded(item)"
              :aria-controls="'nav-group-' + item.path.split('/').pop()"
              :aria-label="item.label"
              :title="sidebarCollapsed ? item.label : undefined"
              @click="handleGroupClick(item)"
            >
              <span>{{ sidebarCollapsed ? shortName(item.label) : item.label }}</span>
              <span v-if="!sidebarCollapsed" aria-hidden="true">{{ isGroupExpanded(item) ? '−' : '+' }}</span>
            </button>
            <div
              :hidden="!isGroupExpanded(item)"
              :id="'nav-group-' + item.path.split('/').pop()"
              class="mb-1 pl-3"
            >
              <router-link
                v-for="child in item.children"
                :key="child.path"
                :to="getDevPreviewRoute(child.path)"
                class="sidebar-link mb-0.5 py-1.5 text-sm"
                :class="{ 'sidebar-link-active': route.path === child.path }"
                @click="handleMenuItemClick(child.path)"
              >
                {{ child.label }}
              </router-link>
            </div>
          </template>
          <router-link
            v-else
            :id="tourIds[item.path]"
            :to="getDevPreviewRoute(item.path)"
            class="sidebar-link mb-1"
            :class="{ 'sidebar-link-active': isActive(item.path), 'sidebar-link-collapsed': sidebarCollapsed }"
            :aria-label="item.label"
            :title="sidebarCollapsed ? item.label : undefined"
            :data-tour="item.path === '/keys' ? 'sidebar-my-keys' : undefined"
            @click="handleMenuItemClick(item.path)"
          >
            {{ sidebarCollapsed ? shortName(item.label) : item.label }}
          </router-link>
        </template>
      </div>
    </nav>
  </aside>
  <div
    v-if="mobileOpen && !desktop"
    class="fixed inset-0 z-30 bg-black/50"
    aria-hidden="true"
    @click="closeMobile"
  ></div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAdminSettingsStore, useAppStore, useAuthStore, useOnboardingStore } from '@/stores'
import { getDevPreviewRoute } from '@/utils/devPreview'
import { FeatureFlags, makeSidebarFlag } from '@/utils/featureFlags'

interface NavItem {
  path: string
  label: string
  hideInSimpleMode?: boolean
  children?: NavItem[]
  /**
   * When true, the parent item only toggles the expand/collapse state and
   * does NOT navigate to its `path`. The `path` is purely a stable key.
   */
  expandOnly?: boolean
  /**
   * 可选的功能开关 getter。返回 false 时菜单项被隐藏；返回 undefined/true 时显示。
   * 宽容策略（undefined → 显示）避免 public settings 未加载完成时菜单闪烁消失。
   * Getter 里访问的 reactive 来源（store / composable）会被 computed 自动追踪，
   * 开关切换时菜单自动更新。
   */
  featureFlag?: () => boolean | undefined
}

// applyFeatureFlags 递归过滤掉 featureFlag() === false 的节点（含子节点）。
// 使用 `!== false` 宽容语义：undefined（设置未加载）或 true 都视为显示。
function applyFeatureFlags(items: NavItem[]): NavItem[] {
  const out: NavItem[] = []
  for (const item of items) {
    if (item.featureFlag && item.featureFlag() === false) continue
    if (item.children) {
      out.push({ ...item, children: applyFeatureFlags(item.children) })
    } else {
      out.push(item)
    }
  }
  return out
}

const { t, locale } = useI18n()

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()
const onboardingStore = useOnboardingStore()
const adminSettingsStore = useAdminSettingsStore()

const desktop = ref(window.innerWidth >= 1024)
const sidebarCollapsed = computed(() => desktop.value && appStore.sidebarCollapsed)
const mobileOpen = computed(() => appStore.mobileOpen)
const isAdmin = computed(() => authStore.isAdmin)

// Site settings from appStore (cached, no flicker)
const siteName = computed(() => appStore.siteName)
const siteLogo = computed(() => appStore.siteLogo)
const settingsLoaded = computed(() => appStore.publicSettingsLoaded)

// Public-settings flags go through the registry in utils/featureFlags.ts,
// which handles the opt-in vs opt-out fallback when settings haven't loaded
// yet. Admin-only flags (not in public settings) stay inline below.
const flagChannelMonitor = makeSidebarFlag(FeatureFlags.channelMonitor)
const flagPayment = makeSidebarFlag(FeatureFlags.payment)
// const flagAvailableChannels = makeSidebarFlag(FeatureFlags.availableChannels) // disabled
const flagAffiliate = makeSidebarFlag(FeatureFlags.affiliate)
const flagRiskControl = makeSidebarFlag(FeatureFlags.riskControl)
const flagOpsMonitoring = () => adminSettingsStore.opsMonitoringEnabled
const flagAdminPayment = () => adminSettingsStore.paymentEnabled

// buildSelfNavItems 构造用户自己的导航项（用户端主菜单和管理员的"我的账户"子菜单共享这组声明）。
// withDashboard=true 时包含仪表盘（用户端），false 时不含（管理员的个人区已经有独立仪表盘入口）。
//
// 条目顺序：密钥 → 用量 → 可用渠道 → 渠道状态 → 订阅/支付 → 兑换/资料。
// 可用渠道紧挨渠道状态之上，让用户"先看自己能用什么、再看对应状态"。
function buildSelfNavItems(withDashboard: boolean): NavItem[] {
  const items: NavItem[] = []
  if (withDashboard) {
    items.push({ path: '/dashboard', label: t('nav.dashboard') })
  }
  items.push(
    { path: '/keys', label: t('nav.apiKeys') },
    { path: '/usage', label: t('nav.usage'), hideInSimpleMode: true },
    // { path: '/available-channels', label: t('nav.availableChannels'), hideInSimpleMode: true, featureFlag: flagAvailableChannels },
    { path: '/monitor', label: t('nav.channelStatus'), featureFlag: flagChannelMonitor },
    // { path: '/subscriptions', label: t('nav.mySubscriptions'), hideInSimpleMode: true },
    { path: '/purchase', label: t('nav.buySubscription'), hideInSimpleMode: true, featureFlag: flagPayment },
    { path: '/orders', label: t('nav.myOrders'), hideInSimpleMode: true, featureFlag: flagPayment },
    { path: '/redeem', label: t('nav.redeem'), hideInSimpleMode: true },
    { path: '/affiliate', label: t('nav.affiliate'), hideInSimpleMode: true, featureFlag: flagAffiliate },
    { path: '/profile', label: t('nav.profile') },
    ...customMenuItemsForUser.value.map((item): NavItem => ({
      path: `/custom/${item.id}`,
      label: item.label,
    })),
  )
  return items
}

// finalizeNav 合并三重过滤：featureFlag 过滤 + simple 模式过滤。
function finalizeNav(items: NavItem[]): NavItem[] {
  const visible = applyFeatureFlags(items)
  return authStore.isSimpleMode ? visible.filter(item => !item.hideInSimpleMode) : visible
}

// User navigation items (for regular users)
const userNavItems = computed((): NavItem[] => finalizeNav(buildSelfNavItems(true)))

// Personal navigation items (for admin's "My Account" section, without Dashboard).
// Admins access 可用渠道 from this section just like regular users — there is no
// separate admin entry, since the page is purely a user-facing view.
const personalNavItems = computed((): NavItem[] => finalizeNav(buildSelfNavItems(false)))

// Custom menu items filtered by visibility
const customMenuItemsForUser = computed(() => {
  const items = appStore.cachedPublicSettings?.custom_menu_items ?? []
  return items
    .filter((item) => item.visibility === 'user')
    .sort((a, b) => a.sort_order - b.sort_order)
})

const customMenuItemsForAdmin = computed(() => {
  return adminSettingsStore.customMenuItems
    .filter((item) => item.visibility === 'admin')
    .sort((a, b) => a.sort_order - b.sort_order)
})

// Admin navigation items
const adminNavItems = computed((): NavItem[] => {
  const baseItems: NavItem[] = [
    { path: '/admin/dashboard', label: t('nav.dashboard') },
    { path: '/admin/ops', label: t('nav.ops'), featureFlag: flagOpsMonitoring },
    { path: '/admin/users', label: t('nav.users'), hideInSimpleMode: true },
    { path: '/admin/groups', label: t('nav.groups'), hideInSimpleMode: true },
    {
      path: '/admin/channels',
      label: t('nav.channelManagement'),
      hideInSimpleMode: true,
      expandOnly: true,
      children: [
        { path: '/admin/channels/pricing', label: t('nav.channelPricing') },
        { path: '/admin/channels/monitor', label: t('nav.channelMonitor'), featureFlag: flagChannelMonitor },
      ],
    },
    { path: '/admin/subscriptions', label: t('nav.subscriptions'), hideInSimpleMode: true },
    { path: '/admin/accounts', label: t('nav.accounts') },
    { path: '/admin/announcements', label: t('nav.announcements') },
    { path: '/admin/proxies', label: t('nav.proxies') },
    { path: '/admin/risk-control', label: t('nav.riskControl'), hideInSimpleMode: true, featureFlag: flagRiskControl },
    { path: '/admin/redeem', label: t('nav.redeemCodes'), hideInSimpleMode: true },
    { path: '/admin/promo-codes', label: t('nav.promoCodes'), hideInSimpleMode: true },
    {
      path: '/admin/affiliates',
      label: t('nav.affiliateManagement'),
      hideInSimpleMode: true,
      expandOnly: true,
      featureFlag: flagAffiliate,
      children: [
        { path: '/admin/affiliates/invites', label: t('nav.affiliateInviteRecords') },
        { path: '/admin/affiliates/rebates', label: t('nav.affiliateRebateRecords') },
        { path: '/admin/affiliates/transfers', label: t('nav.affiliateTransferRecords') },
      ],
    },
    {
      path: '/admin/orders',
      label: t('nav.orderManagement'),
      hideInSimpleMode: true,
      expandOnly: true,
      featureFlag: flagAdminPayment,
      children: [
        { path: '/admin/orders/dashboard', label: t('nav.paymentDashboard') },
        { path: '/admin/orders', label: t('nav.orderManagement') },
        { path: '/admin/orders/plans', label: t('nav.paymentPlans') },
      ],
    },
    { path: '/admin/usage', label: t('nav.usage') }
  ]

  const visible = applyFeatureFlags(baseItems)

  // 简单模式下，在系统设置前插入 API密钥
  if (authStore.isSimpleMode) {
    const filtered = visible.filter(item => !item.hideInSimpleMode)
    filtered.push({ path: '/keys', label: t('nav.apiKeys') })
    filtered.push({ path: '/admin/settings', label: t('nav.settings') })
    for (const cm of customMenuItemsForAdmin.value) {
      filtered.push({ path: `/custom/${cm.id}`, label: cm.label })
    }
    return filtered
  }

  visible.push({ path: '/admin/settings', label: t('nav.settings') })
  for (const cm of customMenuItemsForAdmin.value) {
    visible.push({ path: `/custom/${cm.id}`, label: cm.label })
  }
  return visible
})

// Preserve each role's original order, simple mode and feature flags.
const sections = computed(() => {
  if (!isAdmin.value) {
    return appStore.backendModeEnabled ? [] : [{ id: 'user', items: userNavItems.value }]
  }
  const result = [{ id: 'admin', items: adminNavItems.value }]
  if (!authStore.isSimpleMode) result.push({ id: 'personal', items: personalNavItems.value })
  return result
})

const tourIds: Record<string, string> = {
  '/admin/accounts': 'sidebar-channel-manage',
  '/admin/groups': 'sidebar-group-manage',
  '/admin/redeem': 'sidebar-wallet'
}
const menuLabel = computed(() => locale.value.startsWith('zh') ? '导航' : 'Navigation')
const sidebar = ref<HTMLElement>()
const mobileClose = ref<HTMLButtonElement>()

function shortName(label: string) {
  const words = label.trim().split(/\s+/)
  if (words.length > 1) return words.map(word => word[0]).join('').toUpperCase()
  const letters = Array.from(label)
  return letters.slice(0, /[\u3400-\u9fff]/.test(label) ? 2 : 5).join('')
}

function toggleSidebar() {
  appStore.toggleSidebar()
}

function closeMobile() {
  appStore.setMobileOpen(false)
}

function syncViewport() {
  desktop.value = window.innerWidth >= 1024
  if (desktop.value && mobileOpen.value) closeMobile()
}

watch(mobileOpen, async (open) => {
  await nextTick()
  if (desktop.value || open !== mobileOpen.value) return
  if (open) mobileClose.value?.focus()
  else document.getElementById('app-nav-button')?.focus()
})

function handleSidebarKey(event: KeyboardEvent) {
  if (desktop.value || !mobileOpen.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMobile()
  } else if (event.key === 'Tab' && sidebar.value) {
    const controls = Array.from(sidebar.value.querySelectorAll<HTMLElement>('a[href],button:enabled'))
      .filter(node => !node.closest('[hidden]'))
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }
}

function handleMenuItemClick(itemPath: string) {
  if (mobileOpen.value) closeMobile()
  const selector = itemPath === '/keys'
    ? '[data-tour="sidebar-my-keys"]'
    : tourIds[itemPath] ? '#' + tourIds[itemPath] : undefined
  if (selector && onboardingStore.isCurrentStep(selector)) {
    onboardingStore.nextStep(500)
  }
}

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(path + '/')
}

function isGroupActive(item: NavItem): boolean {
  return item.children?.some(child => route.path === child.path) ?? false
}

// Reveal the active group on navigation, then respect the user's own toggle.
const groupOverrides = ref(new Map<string, boolean>())
watch(() => route.path, () => groupOverrides.value.clear())

function isGroupExpanded(item: NavItem): boolean {
  return !sidebarCollapsed.value && (groupOverrides.value.get(item.path) ?? isGroupActive(item))
}

function handleGroupClick(item: NavItem) {
  const wasCollapsed = sidebarCollapsed.value
  const expanded = isGroupExpanded(item)
  if (wasCollapsed) toggleSidebar()
  groupOverrides.value.set(item.path, wasCollapsed || !expanded || !item.expandOnly)
  if (!item.expandOnly && route.path !== item.path) {
    router.push(getDevPreviewRoute(item.path))
  }
}

// Fetch admin settings (for feature-gated nav items like Ops).
watch(
  isAdmin,
  (v) => {
    if (v) {
      adminSettingsStore.fetch()
    }
  },
  { immediate: true }
)

onMounted(() => {
  syncViewport()
  window.addEventListener('resize', syncViewport)
  if (isAdmin.value) {
    adminSettingsStore.fetch()
  }
})
onBeforeUnmount(() => window.removeEventListener('resize', syncViewport))
</script>

<style scoped>
.sidebar {
  max-width: calc(100vw - 1rem);
  color: var(--navigation-ink);
  border-color: var(--navigation-line);
  transition: none;
}
.sidebar-header {
  flex-shrink: 0;
  gap: .65rem;
  padding-inline: 1rem;
}
.sidebar-header-collapsed {
  justify-content: center;
  padding-inline: .25rem;
}
.sidebar-brand {
  min-width: 0;
  flex: 1;
}
.sidebar-brand-title {
  display: block;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  font-weight: 600;
}
.sidebar-toggle {
  display: inline-flex;
  min-width: 2.4rem;
  min-height: 2.4rem;
  align-items: center;
  justify-content: center;
  padding-inline: .25rem;
  border-radius: .45rem;
}
.sidebar-toggle span { font-size: 1.45rem }
.sidebar-nav { padding-block: .65rem; overscroll-behavior: contain }
.sidebar-section { margin-bottom: .8rem }
.sidebar-link {
  justify-content: space-between;
  overflow-wrap: anywhere;
  font-size: .97rem;
  color: var(--navigation-ink);
  text-align: left;
  transition: none;
}
.sidebar-link:active { transform: none }
.sidebar-toggle:hover, .sidebar-link:hover { background: var(--navigation-hover) }
.sidebar-link-active, .sidebar-link-active:hover {
  background: var(--navigation-active);
  font-weight: 600;
}
.sidebar-link-collapsed {
  padding-inline: .125rem;
  font-size: .84rem;
  justify-content: center;
  text-align: center;
}
.sidebar-section-title {
  font: inherit;
  font-size: .85rem;
  padding-inline: .6rem;
  color: var(--navigation-muted);
  text-transform: none;
  letter-spacing: normal;
}
.sidebar :focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
@media (max-width: 1023px) {
  .sidebar { background: var(--navigation-paper) }
}
</style>
