import api from './index'
import type { User } from '../types'

export const userApi = {
  // 获取当前用户信息
  getCurrentUser() {
    return api.get<any, { success: boolean; data: User }>('/users/me')
  },

  // 获取用户信息
  getUserInfo(id: string) {
    return api.get<any, { success: boolean; data: User }>(`/users/${id}`)
  },

  // 更新用户信息
  updateUserInfo(id: string, data: Partial<User>) {
    return api.put<any, { success: boolean; data: User }>(`/users/${id}`, data)
  }
}
