import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue')
    },
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/DashboardView.vue')
        },
        {
          path: 'booking',
          name: 'booking',
          component: () => import('@/views/BookingView.vue')
        },
        {
          path: 'site-category',
          name: 'site-category',
          component: () => import('@/views/SiteCategoryView.vue')
        },
        {
          path: 'site',
          name: 'site',
          component: () => import('@/views/SiteView.vue')
        },
        {
          path: 'user',
          name: 'user',
          component: () => import('@/views/UserView.vue')
        },
        {
          path: 'school-history',
          name: 'school-history',
          component: () => import('@/views/SchoolHistoryView.vue')
        },
        {
          path: 'cultural-feature',
          name: 'cultural-feature',
          component: () => import('@/views/CulturalFeatureView.vue')
        }
      ]
    }
  ]
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (to.path === '/login') {
    return true
  }

  if (!auth.token) {
    return { path: '/login', replace: true }
  }

  if (!auth.meLoaded) {
    try {
      await auth.fetchMe()
    } catch {
      auth.logout()
      return { path: '/login', replace: true }
    }
  }

  return true
})

export default router
