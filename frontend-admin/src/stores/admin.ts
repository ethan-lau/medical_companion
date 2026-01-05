import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Admin {
  id: string
  username: string
  createdAt: string
}

export const useAdminStore = defineStore('admin', () => {
  const admin = ref<Admin | null>(null)
  const token = ref<string | null>(localStorage.getItem('admin_token'))

  const setAdmin = (adminData: Admin) => {
    admin.value = adminData
  }

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('admin_token', newToken)
  }

  const clearAuth = () => {
    admin.value = null
    token.value = null
    localStorage.removeItem('admin_token')
  }

  const isAuthenticated = () => {
    return !!token.value
  }

  return {
    admin,
    token,
    setAdmin,
    setToken,
    clearAuth,
    isAuthenticated
  }
})
