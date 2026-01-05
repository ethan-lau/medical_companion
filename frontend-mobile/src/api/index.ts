import axios from 'axios'
import { showToast } from 'vant'
import router from '../router'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response
      
      if (status === 401) {
        // 只有在非登录页面才清除token并跳转
        const currentPath = window.location.pathname
        if (currentPath !== '/login') {
          localStorage.removeItem('token')
          router.push('/login')
          showToast('登录已过期，请重新登录')
        }
      } else if (status === 403) {
        showToast('没有权限访问')
      } else if (status === 404) {
        showToast('请求的资源不存在')
      } else if (status >= 500) {
        showToast('服务器错误，请稍后重试')
      } else {
        showToast(data.message || '请求失败')
      }
    } else if (error.request) {
      showToast('网络错误，请检查网络连接')
    } else {
      showToast('请求失败')
    }
    
    return Promise.reject(error)
  }
)

export default api
