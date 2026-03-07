import { http } from '@/utils/http'

export interface Site {
  id: number
  campusId: number
  categoryId: number
  name: string
  aliases?: string
  description?: string
  latitude?: number
  longitude?: number
  image?: string
  createTime?: string
  updateTime?: string
}

export interface SiteListParams {
  campusId?: number
  categoryId?: number
  keyword?: string
  page?: number
  size?: number
}

export function getSites(params: SiteListParams) {
  return http.get('/api/admin/site/list', { params })
}

export function getSiteDetail(id: number) {
  return http.get(`/api/admin/site/${id}`)
}

export function createSite(data: Partial<Site>) {
  return http.post('/api/admin/site/create', data)
}

export function updateSite(id: number, data: Partial<Site>) {
  return http.post(`/api/admin/site/${id}/update`, data)
}

export function deleteSite(id: number) {
  return http.post(`/api/admin/site/${id}/delete`)
}
