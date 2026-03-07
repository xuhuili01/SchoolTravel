import { http } from '@/utils/http'

export interface AppUser {
  id: number
  openid?: string
  nickname?: string
  avatarUrl?: string
  phone?: string
  createTime?: string
  updateTime?: string
}

export interface UserListParams {
  keyword?: string
  page?: number
  size?: number
}

export function getUsers(params: UserListParams) {
  return http.get('/api/admin/user/list', { params })
}

export function getUserDetail(id: number) {
  return http.get(`/api/admin/user/${id}`)
}

export function updateUser(id: number, data: Partial<AppUser>) {
  return http.post(`/api/admin/user/${id}/update`, data)
}

export function deleteUser(id: number) {
  return http.post(`/api/admin/user/${id}/delete`)
}
