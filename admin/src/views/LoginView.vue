<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const username = ref('admin')
const password = ref('admin123456')
const loading = ref(false)
const errorMsg = ref('')

async function onSubmit() {
  loading.value = true
  errorMsg.value = ''
  try {
    await auth.login(username.value.trim(), password.value)
    await router.replace('/')
  } catch (e: any) {
    errorMsg.value = e?.response?.data?.message || e?.message || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page-bg relative flex min-h-screen items-center justify-center overflow-hidden p-6">
    <!-- 背景装饰 -->
    <div class="pointer-events-none absolute inset-0">
      <div class="login-blob absolute -left-56 -top-56 h-[28rem] w-[28rem] rounded-full bg-primary-500/10 blur-3xl" />
      <div class="login-blob login-blob-slow absolute -bottom-56 -right-56 h-[32rem] w-[32rem] rounded-full bg-sky-500/8 blur-3xl" />
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(99,102,241,0.14),transparent_65%)]" />
    </div>

    <div class="relative w-full max-w-md">
      <!-- Logo 与标题 -->
      <div class="mb-8 text-center">
        <div class="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/20 shadow-lg shadow-primary-500/20">
          <svg class="h-7 w-7 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <h1 class="mt-4 text-2xl font-semibold tracking-tight text-white">校园导览</h1>
        <p class="mt-1 text-slate-400">管理后台</p>
      </div>

      <!-- 登录卡片 -->
      <div class="rounded-2xl border border-slate-600/40 bg-slate-800/60 p-8 shadow-2xl shadow-black/20 backdrop-blur-xl">
        <h2 class="text-lg font-medium text-white">管理员登录</h2>
        <p class="mt-1 text-sm text-slate-500">使用您的账号进入后台</p>

        <form class="mt-6 space-y-5" @submit.prevent="onSubmit">
          <div class="space-y-2">
            <label for="login-username" class="ui-label block">用户名</label>
            <input
              id="login-username"
              v-model="username"
              type="text"
              class="ui-input"
              placeholder="请输入用户名"
              autocomplete="username"
              required
            />
          </div>

          <div class="space-y-2">
            <label for="login-password" class="ui-label block">密码</label>
            <input
              id="login-password"
              v-model="password"
              type="password"
              class="ui-input"
              placeholder="请输入密码"
              autocomplete="current-password"
              required
            />
          </div>

          <p v-if="errorMsg" class="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400" role="alert">{{ errorMsg }}</p>

          <button
            type="submit"
            class="w-full ui-btn-primary py-3.5 text-base"
            :disabled="loading"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </button>
        </form>

        <details class="mt-6 group">
          <summary class="cursor-pointer text-xs text-slate-500 hover:text-slate-400">
            默认账号信息
          </summary>
          <div class="mt-2 rounded-lg bg-slate-700/30 px-3 py-2 text-xs text-slate-500">
            <p>用户名：admin</p>
            <p>密码：admin123456</p>
            <p class="mt-1 text-slate-600">可在 .env 中用 ADMIN_BOOTSTRAP_* 覆盖</p>
          </div>
        </details>
      </div>

      <p class="mt-6 text-center text-xs text-slate-500">
        后端接口：/api
      </p>
    </div>
  </div>
</template>
