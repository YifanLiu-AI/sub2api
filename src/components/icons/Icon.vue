<template>
  <span
    role="img"
    :aria-label="label"
    :title="label"
    class="symbol"
    :class="['symbol-' + size, { 'symbol-word': text.length > 1, 'font-semibold': strokeWidth >= 2 }]"
  >{{ text }}</span>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue'

const props = withDefaults(defineProps<{
  name: keyof typeof icons
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  strokeWidth?: number
}>(), {
  size: 'md',
  strokeWidth: 1.5
})

// Preserve the original names and size API for all existing controls.
// Entries with no shared typographic symbol use short localized text.
const icons = {
  play: ['▷', 'Play', '播放'],
  refresh: ['↻', 'Refresh', '刷新'],
  edit: ['✎', 'Edit', '编辑'],
  trash: ['', 'Delete', '删除', 'Del', '删'],
  plus: ['+', 'Add', '添加'],
  search: ['', 'Search', '搜索', 'Find', '查'],
  more: ['…', 'More', '更多'],
  chart: ['', 'Chart', '图表', 'Plot', '图'],
  clock: ['', 'Time', '时间', 'Time', '时'],
  link: ['', 'Link', '链接', 'Link', '链'],
  sync: ['↺', 'Sync', '同步'],
  chevronDown: ['⌄', 'Expand', '展开'],
  chevronRight: ['›', 'Next', '下一项'],
  chevronLeft: ['‹', 'Previous', '上一项'],
  check: ['✓', 'Confirm', '确认'],
  x: ['×', 'Close', '关闭'],
  eye: ['', 'Show', '显示', 'Show', '显'],
  eyeOff: ['', 'Hide', '隐藏', 'Hide', '隐'],
  cog: ['⚙︎', 'Settings', '设置'],
  grid: ['', 'Grid', '网格', 'Grid', '格'],
  chat: ['', 'Chat', '对话', 'Chat', '聊'],
  lightbulb: ['', 'Tip', '提示', 'Tip', '示'],
  arrowRight: ['→', 'Right', '向右'],
  arrowLeft: ['←', 'Left', '向左'],
  arrowUp: ['↑', 'Up', '向上'],
  arrowDown: ['↓', 'Down', '向下'],
  arrowsUpDown: ['↕', 'Reorder', '排序'],
  chevronUp: ['⌃', 'Collapse', '收起'],
  externalLink: ['↗', 'External link', '外部链接'],
  checkCircle: ['✓', 'Success', '成功'],
  xCircle: ['×', 'Error', '错误'],
  exclamationCircle: ['!', 'Important', '重要'],
  exclamationTriangle: ['!', 'Warning', '警告'],
  infoCircle: ['i', 'Information', '信息'],
  questionCircle: ['?', 'Help', '帮助'],
  user: ['', 'User', '用户', 'User', '人'],
  userCircle: ['', 'Profile', '资料', 'Me', '我'],
  userPlus: ['+', 'Add user', '添加用户'],
  users: ['', 'Users', '用户列表', 'All', '组'],
  document: ['', 'Document', '文档', 'Doc', '文'],
  clipboard: ['', 'Clipboard', '剪贴板', 'Clip', '贴'],
  copy: ['', 'Copy', '复制', 'Copy', '复'],
  inbox: ['', 'Inbox', '收件箱', 'In', '收'],
  download: ['↓', 'Download', '下载'],
  upload: ['↑', 'Upload', '上传'],
  filter: ['', 'Filter', '筛选', 'Filter', '筛'],
  globe: ['', 'Network', '网络', 'Net', '网'],
  sort: ['↕', 'Sort', '排序'],
  key: ['', 'Key', '密钥', 'Key', '钥'],
  lock: ['', 'Lock', '锁定', 'Lock', '锁'],
  shield: ['', 'Protection', '保护', 'Safe', '护'],
  menu: ['≡', 'Menu', '菜单'],
  calendar: ['', 'Calendar', '日历', 'Date', '日'],
  home: ['', 'Home', '首页', 'Home', '首'],
  terminal: ['>_', 'Terminal', '终端'],
  gift: ['', 'Gift', '礼物', 'Gift', '礼'],
  creditCard: ['', 'Card', '卡片', 'Card', '卡'],
  mail: ['@', 'Email', '邮箱'],
  chartBar: ['', 'Bar chart', '柱状图', 'Bars', '图'],
  trendingUp: ['↗', 'Upward trend', '上升'],
  database: ['', 'Database', '数据库', 'DB', '库'],
  cube: ['', 'Model', '模型', 'Model', '模'],
  bell: ['', 'Announcements', '公告', 'News', '公告'],
  bolt: ['ϟ', 'Power', '电源'],
  sparkles: ['✦', 'Highlights', '亮点'],
  cloud: ['☁︎', 'Cloud', '云端'],
  server: ['', 'Server', '服务器', 'Host', '机'],
  sun: ['☀︎', 'Light mode', '浅色模式'],
  moon: ['☾', 'Dark mode', '深色模式'],
  book: ['', 'Documentation', '文档', 'Docs', '文'],
  dollar: ['$', 'Cost', '费用'],
  ban: ['⊘', 'Disable', '禁用'],
  login: ['', 'Log in', '登录', 'In', '登'],
  swap: ['⇄', 'Swap', '交换'],
  beaker: ['', 'Experiment', '实验', 'Lab', '试'],
  cpu: ['CPU', 'Processor', '处理器'],
  chatBubble: ['…', 'Conversation', '对话'],
  calculator: ['±', 'Calculate', '计算'],
  fire: ['', 'Popular', '热门', 'Hot', '热'],
  badge: ['✓', 'Verified', '已验证'],
  brain: ['', 'Thinking', '思考', 'AI', '思']
} as const

const globals = getCurrentInstance()?.appContext.config.globalProperties
const zh = computed(() => (globals?.$i18n?.locale ?? document.documentElement.lang).startsWith('zh'))
const entry = computed<readonly string[]>(() => icons[props.name] ?? ['?', 'Unknown', '未知'])
const label = computed(() => entry.value[zh.value ? 2 : 1])
const text = computed(() => entry.value[0] || entry.value[zh.value ? 4 : 3] || label.value)
</script>

<style scoped>
.symbol {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  vertical-align: middle;
  line-height: 1;
  min-width: 1em;
  white-space: nowrap;
  font-family: inherit;
}
.symbol-xs { font-size: .8rem }
.symbol-sm { font-size: 1rem }
.symbol-md { font-size: 1.15rem }
.symbol-lg { font-size: 1.3rem }
.symbol-xl { font-size: 1.6rem }
.symbol-word { min-width: max-content; font-size: .8rem }
</style>
