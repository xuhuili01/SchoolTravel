import { http } from '@/utils/http'

export interface CulturalFeature {
  id: number
  title: string
  content?: string
  icon?: string
  description?: string
  significance?: string
  createTime?: string
  updateTime?: string
}

export interface CulturalFeatureParams {
  keyword?: string
  page?: number
  size?: number
}

export function getCulturalFeatures(params: CulturalFeatureParams) {
  return http.get('/api/admin/cultural-feature/list', { params })
}

export function getCulturalFeatureDetail(id: number) {
  return http.get(`/api/admin/cultural-feature/${id}`)
}

export function createCulturalFeature(data: Partial<CulturalFeature>) {
  return http.post('/api/admin/cultural-feature/create', data)
}

export function updateCulturalFeature(id: number, data: Partial<CulturalFeature>) {
  return http.post(`/api/admin/cultural-feature/${id}/update`, data)
}

export function deleteCulturalFeature(id: number) {
  return http.post(`/api/admin/cultural-feature/${id}/delete`)
}
