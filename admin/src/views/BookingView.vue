<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { Booking, BookingListParams } from '@/api/booking'
import { getBookings, updateBookingStatus, STATUS_OPTIONS, STATUS_COLORS } from '@/api/booking'

const loading = ref(false)
const list = ref<Booking[]>([])
const total = ref(0)
const params = reactive<BookingListParams>({
  status: '',
  date: '',
  page: 1,
  size: 10
})

const detailVisible = ref(false)
const currentDetail = ref<Booking | null>(null)

async function loadList() {
  loading.value = true
  try {
    const resp = await getBookings({ ...params })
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
  params.status = ''
  params.date = ''
  params.page = 1
  loadList()
}

function showDetail(row: Booking) {
  currentDetail.value = row
  detailVisible.value = true
}

async function updateStatus(row: Booking, newStatus: string) {
  try {
    await updateBookingStatus(row.id, newStatus)
    row.status = newStatus
  } catch (e: any) {
    alert(e?.response?.data?.message || '操作失败')
  }
}

function getStatusTransitions(status: string): { label: string; value: string }[] {
  if (status === '待审核') {
    return [
      { label: '通过', value: '已通过' },
      { label: '取消', value: '已取消' }
    ]
  }
  if (status === '已通过') {
    return [
      { label: '完成', value: '已完成' },
      { label: '取消', value: '已取消' }
    ]
  }
  return []
}

onMounted(loadList)
</script>

<template>
  <div class="space-y-4">
    <div class="ui-panel-compact">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <button
            v-for="opt in STATUS_OPTIONS"
            :key="opt.value"
            :class="params.status === opt.value ? 'bg-primary-500/20 text-primary-300 border-primary-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'"
            class="px-3 py-1.5 text-sm rounded-lg border border-transparent transition-colors"
            @click="params.status = opt.value; onSearch()"
          >
            {{ opt.label }}
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2 bg-slate-800/60 rounded-lg px-3 h-9 border border-slate-600/40 w-40 relative cursor-pointer" @click="$refs.dateInput?.showPicker()">
            <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            <input
              ref="dateInput"
              v-model="params.date"
              type="date"
              class="bg-transparent text-sm outline-none flex-1 cursor-pointer text-transparent min-w-0 absolute inset-0 w-full h-full opacity-0"
              :class="params.date ? '!text-slate-200 !opacity-100 !static !w-auto' : ''"
            />
            <span v-if="!params.date" class="text-sm text-slate-500 pointer-events-none">请选择日期</span>
          </div>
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
            <th class="px-4 py-3 text-left font-medium">预约编号</th>
            <th class="px-4 py-3 text-left font-medium">姓名</th>
            <th class="px-4 py-3 text-left font-medium">电话</th>
            <th class="px-4 py-3 text-left font-medium">日期</th>
            <th class="px-4 py-3 text-left font-medium">时段</th>
            <th class="px-4 py-3 text-left font-medium">人数</th>
            <th class="px-4 py-3 text-left font-medium">状态</th>
            <th class="px-4 py-3 text-left font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in list" :key="row.id" class="ui-tr">
            <td class="px-4 py-3">{{ row.id }}</td>
            <td class="px-4 py-3">{{ row.bookingCode }}</td>
            <td class="px-4 py-3">{{ row.name }}</td>
            <td class="px-4 py-3">{{ row.phone }}</td>
            <td class="px-4 py-3">{{ row.date }}</td>
            <td class="px-4 py-3">{{ row.timeSlot }}</td>
            <td class="px-4 py-3">{{ row.peopleCount }}</td>
            <td class="px-4 py-3" :class="STATUS_COLORS[row.status]">{{ row.status }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <button class="ui-btn-secondary ui-btn-xs" @click="showDetail(row)">详情</button>
                <template v-if="getStatusTransitions(row.status).length">
                  <button
                    v-for="t in getStatusTransitions(row.status)"
                    :key="t.value"
                    class="ui-btn-primary ui-btn-xs"
                    @click="updateStatus(row, t.value)"
                  >
                    {{ t.label }}
                  </button>
                </template>
              </div>
            </td>
          </tr>
          <tr v-if="!loading && list.length === 0">
            <td colspan="9" class="ui-empty">暂无数据</td>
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

    <div v-if="detailVisible" class="ui-modal-mask" @click.self="detailVisible = false">
      <div class="ui-modal max-w-lg">
        <div class="flex items-center justify-between">
          <h3 class="ui-modal-title">预约详情</h3>
          <button
            type="button"
            class="ui-btn-ghost rounded-lg p-2"
            aria-label="关闭"
            @click="detailVisible = false"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div v-if="currentDetail" class="mt-4 space-y-0 ui-modal-body">
          <div class="ui-modal-row"><span class="ui-modal-row-label">预约编号</span><span class="ui-modal-row-value">{{ currentDetail.bookingCode }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">姓名</span><span class="ui-modal-row-value">{{ currentDetail.name }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">电话</span><span class="ui-modal-row-value">{{ currentDetail.phone }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">日期</span><span class="ui-modal-row-value">{{ currentDetail.date }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">时段</span><span class="ui-modal-row-value">{{ currentDetail.timeSlot }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">人数</span><span class="ui-modal-row-value">{{ currentDetail.peopleCount }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">状态</span><span :class="STATUS_COLORS[currentDetail.status]">{{ currentDetail.status }}</span></div>
          <div v-if="currentDetail.note" class="ui-modal-row"><span class="ui-modal-row-label">备注</span><span class="ui-modal-row-value">{{ currentDetail.note }}</span></div>
          <div class="ui-modal-row"><span class="ui-modal-row-label">创建时间</span><span class="ui-modal-row-value">{{ currentDetail.createTime }}</span></div>
        </div>
        <div class="mt-6 flex justify-end gap-2">
          <button type="button" class="ui-btn-secondary" @click="detailVisible = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>
