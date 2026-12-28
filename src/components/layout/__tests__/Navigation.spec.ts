import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mount, enableAutoUnmount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import AppHeader from '../AppHeader.vue'
import AppSidebar from '../AppSidebar.vue'
import Icon from '../../icons/Icon.vue'

enableAutoUnmount(afterEach)

const app = reactive({
  sidebarCollapsed: false,
  mobileOpen: false,
  publicSettingsLoaded: true,
  siteName: 'Campus', siteLogo: '/campus.png',
  docUrl: 'https://example.org/docs',
  cachedPublicSettings: { custom_menu_items: [
    { visibility: 'user', id: 'paper', label: 'Paper', icon_svg: 'unused' }
  ] },
  toggleSidebar() { this.sidebarCollapsed = !this.sidebarCollapsed },
  toggleMobileSidebar() { this.mobileOpen = !this.mobileOpen },
  setMobileOpen(open: boolean) { this.mobileOpen = open }
})
const auth = reactive({
  isAdmin: false, isSimpleMode: false,
  user: { role: 'student', username: 'student', email: 'user@example.org', balance: 2.5 }
})
const route = reactive({ path: '/usage' })
vi.mock('@/stores', () => ({
  useAppStore: () => app,
  useAuthStore: () => auth,
  useAdminSettingsStore: () => ({ fetch: vi.fn(), customMenuItems: [], paymentEnabled: true }),
  useOnboardingStore: () => ({ isCurrentStep: () => false })
}))
vi.mock('@/stores/app', () => ({ useAppStore: () => app }))
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ push: vi.fn() }) }))
vi.mock('@/utils/devPreview', () => ({ getDevPreviewRoute: (v: string) => v }))
vi.mock('@/components/common/AnnouncementBell.vue', () => ({ default: { template: '<button>News</button>' } }))
vi.mock('@/components/common/SubscriptionProgressMini.vue', () => ({ default: { template: '<span>Plans</span>' } }))
vi.mock('@/components/common/LocaleSwitcher.vue', () => ({ default: { template: '<button>English</button>' } }))

function options() {
  return {
    attachTo: document.body,
    global: {
      plugins: [createI18n({ legacy: false, locale: 'en', missingWarn: false, fallbackWarn: false })],
      stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } }
    }
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  app.mobileOpen = false
  app.sidebarCollapsed = false
  auth.isAdmin = false
  route.path = '/usage'
  document.documentElement.classList.remove('dark')
  localStorage.removeItem('theme')
})

describe('Campus navigation', () => {
  it('keeps the custom page, brand, and accessible names at both sidebar widths', async () => {
    vi.stubGlobal('innerWidth', 1280)
    const page = mount(AppSidebar, options())
    expect(page.get('img').attributes('src')).toBe('/campus.png')
    expect(page.get('[href="/custom/paper"]').text()).toBe('Paper')
    expect(page.find('svg').exists()).toBe(false)
    await page.get('.sidebar-toggle').trigger('click')
    expect(page.get('[href="/custom/paper"]').attributes('aria-label')).toBe('Paper')
    await page.get('.sidebar-toggle').trigger('click')
    expect(page.get('.sidebar-brand-title').text()).toBe('Campus')
  })

  it('allows hiding and reopening a group while one of its pages is active', async () => {
    vi.stubGlobal('innerWidth', 1280)
    auth.isAdmin = true
    route.path = '/admin/orders'
    const page = mount(AppSidebar, options())
    const toggle = page.get('[aria-controls="nav-group-orders"]')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    await page.get('.sidebar-toggle').trigger('click')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(app.sidebarCollapsed).toBe(false)
  })

  it('returns focus to the mobile trigger on Escape without changing desktop preferences', async () => {
    vi.stubGlobal('innerWidth', 320)
    app.sidebarCollapsed = true
    const header = mount(AppHeader, options())
    const drawer = mount(AppSidebar, options())
    await header.get('#app-nav-button').trigger('click')
    await nextTick()
    expect(drawer.get('.sidebar-brand-title').text()).toBe('Campus')
    expect(document.activeElement).toBe(drawer.get('.sidebar-toggle').element)
    await drawer.get('aside').trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(app.mobileOpen).toBe(false)
    expect(document.activeElement).toBe(header.get('#app-nav-button').element)
    expect(app.sidebarCollapsed).toBe(true)
  })

  it('switches theme in both directions and restores the account button focus', async () => {
    const page = mount(AppHeader, options())
    const theme = page.get('button.header-action:not(#app-nav-button)')
    await theme.trigger('click')
    expect(localStorage.getItem('theme')).toBe('dark')
    await theme.trigger('click')
    expect(localStorage.getItem('theme')).toBe('light')
    await page.get('.account-button').trigger('click')
    expect(page.get('#account-options').text()).toContain('$2.50')
    await page.get('#account-options').trigger('keydown', { key: 'Escape' })
    expect(page.find('#account-options').exists()).toBe(false)
    expect(document.activeElement).toBe(page.get('.account-button').element)
  })

  it('keeps icon-only controls named and visible without external images', () => {
    const page = mount(Icon, { props: { name: 'trash', size: 'sm' }, ...options() })
    expect(page.text()).toBe('Del')
    expect(page.attributes('aria-label')).toBe('Delete')
    expect(page.find('svg').exists()).toBe(false)
  })
})
