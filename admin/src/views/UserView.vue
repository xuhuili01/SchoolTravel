<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { AppUser, UserListParams } from '@/api/user'
import { getUsers, updateUser, deleteUser } from '@/api/user'

const list = ref<AppUser[]>([])
const loading = ref(false)
const total = ref(0)

const params = reactive<UserListParams>({
  keyword: '',
  page: 1,
  size: 10
})

const formVisible = ref(false)
const formTitle = ref('')
const form = ref<Partial<AppUser>>({ id: undefined, nickname: '', avatarUrl: '', phone: '' })
const formError = ref('')

async function loadList() {
  loading.value = true
  try {
    const resp = await getUsers({ ...params })
    const pageInfo = resp.data.data
    list.value = pageInfo.list
    total.value = pageInfo.total
  } finally {
    loading.value = false
  }
}

function onSearch() {
  params.page = 1
  loadList()
}

function onReset() {
  params.keyword = ''
  params.page = 1
  loadList()
}

function openEdit(row: AppUser) {
  formTitle.value = '编辑用户'
  form.value = { id: row.id, nickname: row.nickname, avatarUrl: row.avatarUrl, phone: row.phone }
  formError.value = ''
  formVisible.value = true
}

async function saveForm() {
  formError.value = ''
  if (!form.value.id) {
    formError.value = '用户ID不能为空'
    return
  }
  try {
    await updateUser(form.value.id, {
      nickname: form.value.nickname,
      avatarUrl: form.value.avatarUrl,
      phone: form.value.phone
    })
    formVisible.value = false
    loadList()
  } catch (e: any) {
    formError.value = e?.response?.data?.message || '操作失败'
  }
}

async function onDelete(row: AppUser) {
  if (!confirm(`确定删除用户 "${row.nickname || row.id}" 吗？`)) return
  try {
    await deleteUser(row.id)
    loadList()
  } catch (e: any) {
    alert(e?.response?.data?.message || '删除失败')
  }
}

onMounted(loadList)
</script>

<template>
  <div class="space-y-4">
    <div class="ui-panel-compact">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2 flex-1 max-w-sm">
          <span class="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">关键词</span>
          <input v-model="params.keyword" class="ui-input h-9 py-0 text-sm" placeholder="昵称/openid/手机号" />
        </div>
        <div class="flex items-center gap-2">
          <button class="ui-btn-primary h-9 px-5 text-sm" @click="onSearch">查询</button>
          <button class="ui-btn-secondary h-9 px-5 text-sm" @click="onReset">重置</button>
        </div>
      </div>
    </div>

    <div class="ui-table-wrap">
      <table class="w-full">
        <thead class="ui-thead">
          <tr>
            <th class="px-4 py-3 text-left font-medium">ID</th>
            <th class="px-4 py-3 text-left font-medium">昵称</th>
            <th class="px-4 py-3 text-left font-medium">手机号</th>
            <th class="px-4 py-3 text-left font-medium">OpenID</th>
            <th class="px-4 py-3 text-left font-medium">创建时间</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list" :key="row.id" class="ui-tr">
            <td class="px-4 py-3">{{ row.id }}</td>
            <td class="px-4 py-3">{{ row.nickname || '-' }}</td>
            <td class="px-4 py-3 text-slate-400">{{ row.phone || '-' }}</td>
            <td class="px-4 py-3 text-slate-400">{{ row.openid || '-' }}</td>
            <td class="px-4 py-3 text-slate-400">{{ row.createTime || '-' }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button class="ui-btn-secondary ui-btn-xs" @click="openEdit(row)">编辑</button>
                <button class="ui-btn-danger ui-btn-xs" @click="onDelete(row)">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!loading && list.length === 0">
            <td colspan="6" class="ui-empty">暂无数据</td>
          </tr>
        </tbody>
      </table>
      <div v-if="loading" class="ui-loading">加载中...</div>
      <div class="ui-pagination">
        <div class="text-sm text-slate-500">共 {{ total }} 条</div>
        <div class="flex items-center gap-2">
          <button type="button" :disabled="params.page <= 1" class="ui-btn-secondary ui-btn-xs disabled:opacity-40 disabled:cursor-not-allowed" @click="params.page--; loadList()">上一页</button>
          <span class="text-sm px-2">{{ params.page }}</span>
          <button type="button" :disabled="list.length < params.size!" class="ui-btn-secondary ui-btn-xs disabled:opacity-40 disabled:cursor-not-allowed" @click="params.page++; loadList()">下一页</button>
        </div>
      </div>
    </div>

    <div v-if="formVisible" class="ui-modal-mask" @click.self="formVisible = false">
      <div class="ui-modal max-w-lg">
        <div class="flex items-center justify-between">
          <h3 class="ui-modal-title">{{ formTitle }}</h3>
          <button type="button" class="ui-btn-ghost rounded-lg p-2" aria-label="关闭" @click="formVisible = false; formError = ''">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div v-if="formError" class="mt-4 ui-form-error" role="alert">{{ formError }}</div>
        <div class="mt-4 space-y-3">
          <div class="ui-field">
            <label class="ui-label">昵称</label>
            <input v-model="form.nickname" class="ui-input" placeholder="请输入昵称" />
          </div>
          <div class="ui-field">
            <label class="ui-label">手机号</label>
            <input v-model="form.phone" class="ui-input" placeholder="请输入手机号" />
          </div>
          <div class="ui-field">
            <label class="ui-label">头像URL</label>
            <input v-model="form.avatarUrl" class="ui-input" placeholder="https://..." />
          </div>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button class="ui-btn-secondary" @click="formVisible = false; formError = ''">取消</button>
          <button class="ui-btn-primary" @click="saveForm">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>
