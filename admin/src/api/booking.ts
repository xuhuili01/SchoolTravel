import { http } from '@/utils/http'

export interface Booking {
  id: number
  userId: number
  date: string
  timeSlot: string
  peopleCount: number
  name: string
  phone: string
  note?: string
  status: string
  bookingCode: string
  createTime: string
  updateTime: string
}

export interface BookingListParams {
  status?: string
  date?: string
  page?: number
  size?: number
}

export const STATUS_OPTIONS = [
  { label: '全部', value: '' },
  { label: '待审核', value: '待审核' },
  { label: '已通过', value: '已通过' },
  { label: '已完成', value: '已完成' },
  { label: '已取消', value: '已取消' }
]

export const STATUS_COLORS: Record<string, string> = {
  '待审核': 'text-yellow-300',
  '已通过': 'text-green-300',
  '已完成': 'text-blue-300',
  '已取消': 'text-slate-400'
}

export function getBookings(params: BookingListParams) {
  return http.get('/api/admin/booking/list', { params })
}

export function getBookingDetail(id: number) {
  return http.get(`/api/admin/booking/${id}`)
}

export function updateBookingStatus(id: number, status: string) {
  return http.post(`/api/admin/booking/${id}/status?status=${encodeURIComponent(status)}`)
}
