import { http } from '@/utils/http'

export interface SchoolHistory {
  id: number
  title: string
  content?: string
  year?: number
  period?: string
  images?: string
  significance?: string
  createTime?: string
}

export interface SchoolHistoryParams {
  keyword?: string
  page?: number
  size?: number
}

export function getSchoolHistories(params: SchoolHistoryParams) {
  return http.get('/api/admin/school-history/list', { params })
}

export function getSchoolHistoryDetail(id: number) {
  return http.get(`/api/admin/school-history/${id}`)
}

export function createSchoolHistory(data: Partial<SchoolHistory>) {
  return http.post('/api/admin/school-history/create', data)
}

export function updateSchoolHistory(id: number, data: Partial<SchoolHistory>) {
  return http.post(`/api/admin/school-history/${id}/update`, data)
}

export function deleteSchoolHistory(id: number) {
  return http.post(`/api/admin/school-history/${id}/delete`)
}
