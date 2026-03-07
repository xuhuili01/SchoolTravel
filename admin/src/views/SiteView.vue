<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { Site, SiteListParams } from '@/api/site'
import type { SiteCategory } from '@/api/siteCategory'
import { getSites, createSite, updateSite, deleteSite } from '@/api/site'
import { getSiteCategories } from '@/api/siteCategory'

const list = ref<Site[]>([])
const categories = ref<SiteCategory[]>([])
const loading = ref(false)
const total = ref(0)

const params = reactive<SiteListParams>({
  campusId: undefined,
  categoryId: undefined,
  keyword: '',
  page: 1,
  size: 10
})

const formVisible = ref(false)
const formTitle = ref('')
const form = ref<Partial<Site>>({ campusId: 1, categoryId: undefined, name: '' })
const isEdit = ref(false)
const formError = ref('')

async function loadList() {
  loading.value = true
  try {
    const resp = await getSites({ ...params })
    const pageInfo = resp.data.data
    list.value = pageInfo.list
    total.value = pageInfo.total
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  const resp = await getSiteCategories()
  categories.value = resp.data.data
}

function onSearch() {
  params.page = 1
  loadList()
}

function onReset() {
  params.campusId = undefined
  params.categoryId = undefined
  params.keyword = ''
  params.page = 1
  loadList()
}

function openCreate() {
  isEdit.value = false
  formTitle.value = '新增地点'
  form.value = { campusId: 1, categoryId: categories.value[0]?.id, name: '', aliases: '', description: '', latitude: undefined, longitude: undefined, image: '' }
  formError.value = ''
  formVisible.value = true
}

function openEdit(row: Site) {
  isEdit.value = true
  formTitle.value = '编辑地点'
  form.value = { ...row }
  formError.value = ''
  formVisible.value = true
}

async function saveForm() {
  formError.value = ''
  if (!form.value.name) {
    formError.value = '请输入地点名称'
    return
  }
  if (!form.value.campusId || !form.value.categoryId) {
    formError.value = '请选择校区和分类'
    return
  }
  try {
    if (isEdit.value && form.value.id) {
      await updateSite(form.value.id, form.value)
    } else {
      await createSite(form.value)
    }
    formVisible.value = false
    loadList()
  } catch (e: any) {
    formError.value = e?.response?.data?.message || '操作失败'
  }
}

async function onDelete(row: Site) {
  if (!confirm(`确定删除地点 "${row.name}" 吗？`)) return
  try {
    await deleteSite(row.id)
    loadList()
  } catch (e: any) {
    alert(e?.response?.data?.message || '删除失败')
  }
}

onMounted(() => {
  loadCategories()
  loadList()
})
</script>

<template>
  <div class="space-y-4">
    <div class="ui-panel-compact">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2">
          <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">分类</span>
          <div class="relative">
            <select v-model="params.categoryId" class="ui-select h-9 text-sm w-36 appearance-none pr-8" @change="onSearch">
              <option value="">全部</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
            <svg class="w-4 h-4 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
            </svg>
          </div>
        </div>
        <div class="flex items-center gap-2 flex-1 max-w-sm">
          <span class="text-xs font-medium text-slate-500 uppercase tracking-wide whitespace-nowrap">关键词</span>
          <input v-model="params.keyword" class="ui-input h-9 py-0 text-sm" placeholder="名称/别名/描述" />
        </div>
        <div class="flex items-center gap-2">
          <button class="ui-btn-primary h-9 px-5 text-sm" @click="onSearch">查询</button>
          <button class="ui-btn-secondary h-9 px-5 text-sm" @click="onReset">重置</button>
        </div>
        <div class="ml-auto">
          <button class="ui-btn-primary h-9 px-5 text-sm" @click="openCreate">+ 新增地点</button>
        </div>
      </div>
    </div>

    <div class="ui-table-wrap">
      <table class="w-full">
        <thead class="ui-thead">
          <tr>
            <th class="px-4 py-3 text-left font-medium">ID</th>
            <th class="px-4 py-3 text-left font-medium">名称</th>
            <th class="px-4 py-3 text-left font-medium">别名</th>
            <th class="px-4 py-3 text-left font-medium">分类ID</th>
            <th class="px-4 py-3 text-left font-medium">坐标</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list" :key="row.id" class="ui-tr">
            <td class="px-4 py-3">{{ row.id }}</td>
            <td class="px-4 py-3">{{ row.name }}</td>
            <td class="px-4 py-3 text-slate-400">{{ row.aliases || '-' }}</td>
            <td class="px-4 py-3">{{ row.categoryId }}</td>
            <td class="px-4 py-3 text-sm text-slate-400">{{ row.latitude?.toFixed(6) }}, {{ row.longitude?.toFixed(6) }}</td>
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
        <div class="mt-4 space-y-5 max-h-[60vh] overflow-y-auto pr-2">
          <!-- 基本信息 -->
          <div>
            <h4 class="ui-form-section-title">基本信息</h4>
            <div class="grid grid-cols-2 gap-3">
              <div class="col-span-2 ui-field">
                <label class="ui-label">地点名称</label>
                <input v-model="form.name" class="ui-input" placeholder="请输入名称" />
              </div>
              <div class="ui-field">
                <label class="ui-label">校区ID</label>
                <input v-model.number="form.campusId" type="number" class="ui-input" />
              </div>
              <div class="ui-field">
                <label class="ui-label">分类</label>
                <select v-model.number="form.categoryId" class="ui-select w-full">
                  <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div class="col-span-2 ui-field">
                <label class="ui-label">别名（逗号分隔）</label>
                <input v-model="form.aliases" class="ui-input" placeholder="例如：图书馆, 图书大厦" />
              </div>
            </div>
          </div>

          <div class="ui-form-divider" />

          <!-- 详细信息 -->
          <div class="ui-form-section">
            <h4 class="ui-form-section-title">详细信息</h4>
            <div class="ui-field">
              <label class="ui-label">描述</label>
              <textarea v-model="form.description" rows="4" class="ui-textarea" placeholder="地点描述..." />
              <p class="ui-help">可选，建议 10-200 字</p>
            </div>
          </div>

          <div class="ui-form-divider" />

          <!-- 位置信息 -->
          <div class="ui-form-section">
            <h4 class="ui-form-section-title">位置信息</h4>
            <div class="grid grid-cols-2 gap-3">
              <div class="ui-field">
                <label class="ui-label">纬度</label>
                <input v-model.number="form.latitude" type="number" step="0.000001" class="ui-input" />
              </div>
              <div class="ui-field">
                <label class="ui-label">经度</label>
                <input v-model.number="form.longitude" type="number" step="0.000001" class="ui-input" />
              </div>
            </div>
          </div>

          <div class="ui-form-divider" />

          <!-- 媒体信息 -->
          <div class="ui-form-section">
            <h4 class="ui-form-section-title">媒体信息</h4>
            <div class="ui-field">
              <label class="ui-label">图片URL</label>
              <input v-model="form.image" class="ui-input" placeholder="/images/site/xxx.jpg" />
            </div>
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
