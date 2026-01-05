import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import MainLayout from '../layout/MainLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/home',
    children: [
      {
        path: '/home',
        name: 'Home',
        component: () => import('../views/Home.vue'),
        meta: { title: '首页', requiresAuth: true }
      },
      {
        path: '/appointments',
        name: 'Appointments',
        component: () => import('../views/Appointments.vue'),
        meta: { title: '我的预约', requiresAuth: true }
      },
      {
        path: '/payment-records',
        name: 'PaymentRecords',
        component: () => import('../views/Orders.vue'),
        meta: { title: '支付记录', requiresAuth: true }
      },
      {
        path: '/profile',
        name: 'Profile',
        component: () => import('../views/Profile.vue'),
        meta: { title: '个人中心', requiresAuth: true }
      }
    ]
  },
  // 详情页面不使用 MainLayout，避免底部导航栏冲突
  {
    path: '/appointments/create',
    name: 'CreateAppointment',
    component: () => import('../views/CreateAppointment.vue'),
    meta: { title: '创建预约', requiresAuth: true }
  },
  {
    path: '/appointments/:id',
    name: 'AppointmentDetail',
    component: () => import('../views/AppointmentDetail.vue'),
    meta: { title: '预约详情', requiresAuth: true }
  },
  {
    path: '/payment-records/:id',
    name: 'PaymentRecordDetail',
    component: () => import('../views/OrderDetail.vue'),
    meta: { title: '支付记录详情', requiresAuth: true }
  },
  {
    path: '/payment/:paymentRecordId',
    name: 'Payment',
    component: () => import('../views/Payment.vue'),
    meta: { title: '支付', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
