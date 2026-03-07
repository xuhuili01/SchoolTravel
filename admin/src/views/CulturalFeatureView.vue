<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { CulturalFeature, CulturalFeatureParams } from '@/api/culturalFeature'
import { getCulturalFeatures, createCulturalFeature, updateCulturalFeature, deleteCulturalFeature } from '@/api/culturalFeature'

const list = ref<CulturalFeature[]>([])
const loading = ref(false)
const total = ref(0)

const params = reactive<CulturalFeatureParams>({
  keyword: '',
  page: 1,
  size: 10
})

const formVisible = ref(false)
const formTitle = ref('')
const form = ref<Partial<CulturalFeature>>({ title: '', content: '', icon: '', description: '', significance: '' })
const isEdit = ref(false)

async function loadList() {
  loading.value = true
  try {
    const resp = await getCulturalFeatures({ ...params })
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

function openCreate() {
  isEdit.value = false
  formTitle.value = '新增文化特色'
  form.value = { title: '', content: '', icon: '', description: '', significance: '' }
  formVisible.value = true
}

function openEdit(row: CulturalFeature) {
  isEdit.value = true
  formTitle.value = '编辑文化特色'
  form.value = { ...row }
  formVisible.value = true
}

async function saveForm() {
  if (!form.value.title) {
    alert('请输入标题')
    return
  }
  try {
    if (isEdit.value && form.value.id) {
      await updateCulturalFeature(form.value.id, form.value)
    } else {
      await createCulturalFeature(form.value)
    }
    formVisible.value = false
    loadList()
  } catch (e: any) {
    alert(e?.response?.data?.message || '操作失败')
  }
}

async function onDelete(row: CulturalFeature) {
  if (!confirm(`确定删除 "${row.title}" 吗？`)) return
  try {
    await deleteCulturalFeature(row.id)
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
          <input v-model="params.keyword" class="ui-input h-9 py-0 text-sm" placeholder="标题/内容/描述" />
        </div>
        <div class="flex items-center gap-2">
          <button class="ui-btn-primary h-9 px-5 text-sm" @click="onSearch">查询</button>
          <button class="ui-btn-secondary h-9 px-5 text-sm" @click="onReset">重置</button>
        </div>
        <div class="ml-auto">
          <button class="ui-btn-primary h-9 px-5 text-sm" @click="openCreate">+ 新增特色</button>
        </div>
      </div>
    </div>

    <div class="ui-table-wrap">
      <table class="w-full">
        <thead class="ui-thead">
          <tr>
            <th class="px-4 py-3 text-left font-medium">ID</th>
            <th class="px-4 py-3 text-left font-medium">标题</th>
            <th class="px-4 py-3 text-left font-medium">图标</th>
            <th class="px-4 py-3 text-left font-medium">描述</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list" :key="row.id" class="ui-tr">
            <td class="px-4 py-3">{{ row.id }}</td>
            <td class="px-4 py-3">{{ row.title }}</td>
            <td class="px-4 py-3 text-slate-400">{{ row.icon || '-' }}</td>
            <td class="px-4 py-3 text-slate-400 truncate max-w-xs">{{ row.description || '-' }}</td>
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
      <div class="ui-modal max-w-2xl">
        <div class="flex items-center justify-between">
          <h3 class="ui-modal-title">{{ formTitle }}</h3>
          <button type="button" class="ui-btn-ghost rounded-lg p-2" aria-label="关闭" @click="formVisible = false">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-3">
          <div class="col-span-2 space-y-1">
            <label class="ui-label">标题</label>
            <input v-model="form.title" class="ui-input" placeholder="请输入标题" />
          </div>
          <div class="space-y-1">
            <label class="ui-label">图标</label>
            <input v-model="form.icon" class="ui-input" placeholder="图标名称或 URL" />
          </div>
          <div class="space-y-1">
            <label class="ui-label">简要描述</label>
            <input v-model="form.description" class="ui-input" placeholder="一句话描述" />
          </div>
          <div class="col-span-2 space-y-1">
            <label class="ui-label">内容</label>
            <textarea v-model="form.content" rows="4" class="ui-input" placeholder="文化特色内容..." />
          </div>
          <div class="col-span-2 space-y-1">
            <label class="ui-label">文化意义</label>
            <input v-model="form.significance" class="ui-input" placeholder="文化意义简述" />
          </div>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button class="ui-btn-secondary" @click="formVisible = false">取消</button>
          <button class="ui-btn-primary" @click="saveForm">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>
