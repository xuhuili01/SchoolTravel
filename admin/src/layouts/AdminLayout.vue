<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const title = computed(() => {
  if (route.name === 'dashboard') return '仪表盘'
  return '管理后台'
})

function logout() {
  auth.logout()
  router.replace('/login')
}

const navItems = [
  { to: '/', label: '仪表盘', icon: 'dashboard' },
  { to: '/booking', label: '预约审核', icon: 'calendar' },
  { to: '/site-category', label: '分类管理', icon: 'folder' },
  { to: '/site', label: '地点管理', icon: 'map' },
  { to: '/user', label: '用户管理', icon: 'users' },
]
const cultureItems = [
  { to: '/school-history', label: '校史管理', icon: 'book' },
  { to: '/cultural-feature', label: '文化特色', icon: 'sparkles' },
]

const iconMap: Record<string, string> = {
  dashboard: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  folder: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z',
  map: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7',
  users: 'M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h7a4 4 0 014 4v2zM9 10a4 4 0 100-8 4 4 0 000 8zm10-1a3 3 0 10-6 0 3 3 0 006 0z',
  book: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  sparkles: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
}
</script>

<template>
  <div class="flex h-full min-h-0">
    <aside class="ui-sidebar hidden md:flex w-64 flex-col shrink-0">
      <div class="p-5">
        <div class="text-sm font-medium uppercase tracking-wider text-slate-500">Campus Tour</div>
        <div class="mt-1 text-xl font-semibold text-white">管理后台</div>
      </div>

      <nav class="flex-1 space-y-1 px-3 pb-4">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="ui-nav-link"
          :class="route.path === item.to ? 'ui-nav-link-active' : ''"
          exact-active-class="ui-nav-link-active"
        >
          <svg class="ui-icon shrink-0 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="iconMap[item.icon]" />
          </svg>
          <span>{{ item.label }}</span>
        </RouterLink>

        <div class="pt-2">
          <div class="mb-1 px-3 text-sm font-medium uppercase tracking-wider text-slate-500">文化内容</div>
          <RouterLink
            v-for="item in cultureItems"
            :key="item.to"
            :to="item.to"
            class="ui-nav-link"
            :class="route.path === item.to ? 'ui-nav-link-active' : ''"
          >
            <svg class="ui-icon shrink-0 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="iconMap[item.icon]" />
            </svg>
            <span>{{ item.label }}</span>
          </RouterLink>
        </div>
      </nav>

      <div class="border-t border-slate-700/50 p-4">
        <div class="text-sm text-slate-500">已登录</div>
        <div class="mt-1 truncate text-base font-medium text-white">{{ auth.me?.username }}</div>
        <button
          type="button"
          class="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-600/50 bg-slate-800/60 px-3 py-2.5 text-base text-slate-300 transition-colors duration-200 hover:bg-slate-700/60 hover:text-slate-100 cursor-pointer"
          @click="logout"
        >
          <svg class="ui-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          退出登录
        </button>
      </div>
    </aside>

    <main class="min-w-0 flex-1 overflow-auto">
      <header class="ui-topbar sticky top-0 z-10">
        <div class="flex items-center justify-between px-6 py-4">
          <div>
            <p class="text-base text-slate-400">{{ title }}</p>
            <h1 class="text-xl font-semibold text-white">校园导览后台管理</h1>
          </div>
          <div class="flex items-center gap-3">
            <span class="hidden truncate text-base text-slate-300 sm:block">{{ auth.me?.username }}</span>
            <button
              type="button"
              class="ui-btn-ghost ui-btn-xs rounded-lg"
              aria-label="退出登录"
              @click="logout"
            >
              <svg class="ui-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              退出
            </button>
          </div>
        </div>
      </header>

      <div class="p-6">
        <RouterView />
      </div>
    </main>
  </div>
</template>
