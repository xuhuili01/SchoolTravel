import { http } from '@/utils/http'

export interface SiteCategory {
  id: number
  campusId: number
  name: string
  sortOrder?: number
  createTime?: string
}

export function getSiteCategories() {
  return http.get('/api/admin/site-category/list')
}

export function createSiteCategory(data: Partial<SiteCategory>) {
  return http.post('/api/admin/site-category/create', data)
}

export function updateSiteCategory(id: number, data: Partial<SiteCategory>) {
  return http.post(`/api/admin/site-category/${id}/update`, data)
}

export function deleteSiteCategory(id: number) {
  return http.post(`/api/admin/site-category/${id}/delete`)
}
