<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { SiteCategory } from '@/api/siteCategory'
import { getSiteCategories, createSiteCategory, updateSiteCategory, deleteSiteCategory } from '@/api/siteCategory'

const list = ref<SiteCategory[]>([])
const loading = ref(false)

const formVisible = ref(false)
const formTitle = ref('')
const form = ref<Partial<SiteCategory>>({ campusId: 1, name: '', sortOrder: 0 })
const isEdit = ref(false)
const formError = ref('')

async function loadList() {
  loading.value = true
  try {
    const resp = await getSiteCategories()
    list.value = resp.data.data
  } finally {
    loading.value = false
  }
}

function openCreate() {
  isEdit.value = false
  formTitle.value = '新增分类'
  form.value = { campusId: 1, name: '', sortOrder: 0 }
  formError.value = ''
  formVisible.value = true
}

function openEdit(row: SiteCategory) {
  isEdit.value = true
  formTitle.value = '编辑分类'
  form.value = { ...row }
  formError.value = ''
  formVisible.value = true
}

async function saveForm() {
  formError.value = ''
  if (!form.value.name) {
    formError.value = '请输入分类名称'
    return
  }
  try {
    if (isEdit.value && form.value.id) {
      await updateSiteCategory(form.value.id, form.value)
    } else {
      await createSiteCategory(form.value)
    }
    formVisible.value = false
    loadList()
  } catch (e: any) {
    formError.value = e?.response?.data?.message || '操作失败'
  }
}

async function onDelete(row: SiteCategory) {
  if (!confirm(`确定删除分类 "${row.name}" 吗？`)) return
  try {
    await deleteSiteCategory(row.id)
    loadList()
  } catch (e: any) {
    alert(e?.response?.data?.message || '删除失败')
  }
}

onMounted(loadList)
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-semibold text-white">地点分类管理</h2>
      <button type="button" class="ui-btn-primary" @click="openCreate">新增分类</button>
    </div>

    <div class="ui-table-wrap">
      <table class="w-full">
        <thead class="ui-thead">
          <tr>
            <th class="px-4 py-3 text-left font-medium">ID</th>
            <th class="px-4 py-3 text-left font-medium">校区ID</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">排序</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list" :key="row.id" class="ui-tr">
            <td class="px-4 py-3">{{ row.id }}</td>
            <td class="px-4 py-3">{{ row.campusId }}</td>
            <td class="px-4 py-3">{{ row.name }}</td>
            <td class="px-4 py-3">{{ row.sortOrder }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button class="ui-btn-secondary ui-btn-xs" @click="openEdit(row)">编辑</button>
                <button class="ui-btn-danger ui-btn-xs" @click="onDelete(row)">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!loading && list.length === 0">
            <td colspan="5" class="ui-empty">暂无数据</td>
          </tr>
        </tbody>
      </table>
      <div v-if="loading" class="ui-loading">加载中...</div>
    </div>

    <div v-if="formVisible" class="ui-modal-mask" @click.self="formVisible = false">
      <div class="ui-modal max-w-md">
        <div class="flex items-center justify-between">
          <h3 class="ui-modal-title">{{ formTitle }}</h3>
          <button type="button" class="ui-btn-ghost rounded-lg p-2" aria-label="关闭" @click="formVisible = false; formError = ''">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div v-if="formError" class="mt-4 ui-form-error" role="alert">{{ formError }}</div>
        <div class="mt-4 space-y-3">
          <div class="ui-field">
            <label class="ui-label">校区ID</label>
            <input v-model.number="form.campusId" type="number" class="ui-input" />
          </div>
          <div class="ui-field">
            <label class="ui-label">分类名称</label>
            <input v-model="form.name" class="ui-input" placeholder="请输入名称" />
          </div>
          <div class="ui-field">
            <label class="ui-label">排序号</label>
            <input v-model.number="form.sortOrder" type="number" class="ui-input" />
            <p class="ui-help">数字越小越靠前</p>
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
