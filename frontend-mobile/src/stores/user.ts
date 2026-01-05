import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '../types'
import { userApi } from '../api/user'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))

  const setUser = (userData: User) => {
    user.value = userData
  }

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const loadUser = async () => {
    if (!token.value) {
      return
    }

    try {
      const response = await userApi.getCurrentUser()
      if (response.success) {
        user.value = response.data
      }
    } catch (error) {
      console.error('Failed to load user:', error)
      // 如果加载失败，可能是 token 过期，清除认证信息
      clearAuth()
    }
  }

  const clearAuth = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  const isAuthenticated = () => {
    return !!token.value
  }

  return {
    user,
    token,
    setUser,
    setToken,
    loadUser,
    clearAuth,
    isAuthenticated
  }
})
