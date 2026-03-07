<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { getBookings } from '@/api/booking'
import { getSites } from '@/api/site'
import { getCulturalFeatures } from '@/api/culturalFeature'
import { getUsers } from '@/api/user'

const auth = useAuthStore()
const router = useRouter()

const stats = ref({
  pendingBookings: null as number | null,
  siteCount: null as number | null,
  culturalCount: null as number | null,
  userCount: null as number | null,
})

const recentPending = ref<any[]>([])
const recentLoading = ref(false)

async function loadStats() {
  try {
    const [bookingsRes, sitesRes, culturalRes] = await Promise.all([
      getBookings({ status: '待审核', page: 1, size: 1 }),
      getSites({ page: 1, size: 1 }),
      getCulturalFeatures({ page: 1, size: 1 }),
    ])
    stats.value = {
      pendingBookings: bookingsRes.data.data.total,
      siteCount: sitesRes.data.data.total,
      culturalCount: culturalRes.data.data.total,
      userCount: stats.value.userCount,
    }
  } catch {
    // 保持为 null，前端显示 —
  }
}

async function loadUserCount() {
  try {
    const resp = await getUsers({ page: 1, size: 1 })
    stats.value.userCount = resp.data.data.total
  } catch {
    stats.value.userCount = null
  }
}

async function loadRecentPending() {
  recentLoading.value = true
  try {
    const resp = await getBookings({ status: '待审核', page: 1, size: 5 })
    recentPending.value = resp.data.data.list || []
  } catch {
    recentPending.value = []
  } finally {
    recentLoading.value = false
  }
}

async function refreshAll() {
  await Promise.all([loadStats(), loadUserCount(), loadRecentPending()])
}

onMounted(refreshAll)

function greet() {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}

const cards = [
  {
    title: '预约审核',
    desc: '审核访客预约申请',
    to: '/booking',
    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    statKey: 'pendingBookings' as const,
  },
  {
    title: '用户管理',
    desc: '查看与维护用户信息',
    to: '/user',
    icon: 'M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h7a4 4 0 014 4v2zM9 10a4 4 0 100-8 4 4 0 000 8zm10-1a3 3 0 10-6 0 3 3 0 006 0z',
    statKey: 'userCount' as const,
  },
  {
    title: '地点管理',
    desc: '管理地点与分类',
    to: '/site',
    icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7',
    statKey: 'siteCount' as const,
  },
  {
    title: '文化内容',
    desc: '校史与文化特色',
    to: '/school-history',
    icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
    statKey: 'culturalCount' as const,
  },
]

function go(to: string) {
  router.push(to)
}
</script>

<template>
  <div class="space-y-8">
    <!-- 欢迎区 -->
    <div class="ui-panel">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-base text-slate-400">{{ greet() }}，{{ auth.me?.username }}</p>
          <h1 class="mt-1 text-2xl font-semibold text-white sm:text-3xl">欢迎使用校园导览管理后台</h1>
          <p class="mt-2 text-base text-slate-500">
            在此管理预约、地点与文化内容，一切尽在掌握。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" class="ui-btn-secondary" @click="refreshAll">刷新数据</button>
        </div>
      </div>
    </div>
    <!-- 统计概览 -->
    <div>
      <h2 class="mb-4 text-lg font-medium text-slate-200">数据概览</h2>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="card in cards"
          :key="card.to"
          class="ui-tile ui-tile-hover ui-tile-press group relative overflow-hidden cursor-pointer"
          @click="go(card.to)"
        >
          <div class="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary-500/10 blur-xl transition-opacity group-hover:opacity-80" />
          <div class="relative flex items-start justify-between">
            <div>
              <p class="ui-tile-title">{{ card.title }}</p>
              <p class="ui-tile-value">
                {{ stats[card.statKey] !== null ? stats[card.statKey] : '—' }}
              </p>
              <p class="ui-tile-desc">{{ card.desc }}</p>
            </div>
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-500/15 text-primary-400 transition-colors group-hover:bg-primary-500/25">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="card.icon" />
              </svg>
            </div>
          </div>
          <div class="relative mt-4 flex items-center text-sm text-primary-400 opacity-0 transition-opacity group-hover:opacity-100">
            <span>进入管理</span>
            <svg class="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <div>
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-lg font-medium text-slate-200">待审核预约</h2>
        <button type="button" class="ui-btn-ghost ui-btn-xs rounded-lg" @click="go('/booking')">进入列表</button>
      </div>

      <div class="ui-table-wrap">
        <table class="w-full">
          <thead class="ui-thead">
            <tr>
              <th class="px-4 py-3 text-left font-medium">预约ID</th>
              <th class="px-4 py-3 text-left font-medium">日期</th>
              <th class="px-4 py-3 text-left font-medium">时间段</th>
              <th class="px-4 py-3 text-left font-medium">姓名</th>
              <th class="px-4 py-3 text-left font-medium">人数</th>
              <th class="px-4 py-3 text-left font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in recentPending" :key="row.id" class="ui-tr">
              <td class="px-4 py-3">{{ row.id }}</td>
              <td class="px-4 py-3">{{ row.date }}</td>
              <td class="px-4 py-3">{{ row.timeSlot }}</td>
              <td class="px-4 py-3">{{ row.name }}</td>
              <td class="px-4 py-3">{{ row.peopleCount }}</td>
              <td class="px-4 py-3">
                <button class="ui-btn-secondary ui-btn-xs" @click="go('/booking')">去处理</button>
              </td>
            </tr>
            <tr v-if="!recentLoading && recentPending.length === 0">
              <td colspan="6" class="ui-empty">暂无待审核预约</td>
            </tr>
          </tbody>
        </table>
        <div v-if="recentLoading" class="ui-loading">加载中...</div>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div>
      <h2 class="mb-4 text-lg font-medium text-slate-200">快捷入口</h2>
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <button
          type="button"
          class="ui-tile ui-tile-hover ui-tile-press flex flex-col items-center gap-3 py-6 cursor-pointer"
          @click="go('/booking')"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="text-base font-medium text-white">预约审核</span>
        </button>
        <button
          type="button"
          class="ui-tile ui-tile-hover ui-tile-press flex flex-col items-center gap-3 py-6 cursor-pointer"
          @click="go('/site-category')"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <span class="text-base font-medium text-white">分类管理</span>
        </button>
        <button
          type="button"
          class="ui-tile ui-tile-hover ui-tile-press flex flex-col items-center gap-3 py-6 cursor-pointer"
          @click="go('/site')"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </div>
          <span class="text-base font-medium text-white">地点管理</span>
        </button>
        <button
          type="button"
          class="ui-tile ui-tile-hover ui-tile-press flex flex-col items-center gap-3 py-6 cursor-pointer"
          @click="go('/cultural-feature')"
        >
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <span class="text-base font-medium text-white">文化特色</span>
        </button>
      </div>
    </div>
  </div>
</template>
