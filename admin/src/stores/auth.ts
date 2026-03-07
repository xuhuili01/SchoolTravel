import { defineStore } from 'pinia'
import { http } from '@/utils/http'

export type AdminMe = {
  id: number
  username: string
  enabled?: boolean
  lastLoginTime?: string
  createTime?: string
  updateTime?: string
}

type LoginResp = {
  token: string
  adminId: number
  username: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    me: null as AdminMe | null,
    meLoaded: false
  }),
  actions: {
    async login(username: string, password: string) {
      const resp = await http.post('/api/admin/auth/login', { username, password })
      const data: LoginResp = resp.data.data
      this.token = data.token
      localStorage.setItem('admin_token', this.token)
      this.meLoaded = false
      await this.fetchMe()
    },
    async fetchMe() {
      const resp = await http.get('/api/admin/auth/me')
      this.me = resp.data.data
      this.meLoaded = true
    },
    logout() {
      this.token = ''
      this.me = null
      this.meLoaded = false
      localStorage.removeItem('admin_token')
    }
  }
})
