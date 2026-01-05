import api from './index'

export interface AdminLoginParams {
  username: string
  password: string
}

export interface AdminLoginResponse {
  success: boolean
  data: {
    token: string
    refreshToken: string
    admin: {
      id: string
      username: string
      createdAt: string
    }
  }
}

export const authApi = {
  // 管理员登录
  login(params: AdminLoginParams) {
    return api.post<any, AdminLoginResponse>('/auth/admin/login', params)
  },

  // 刷新令牌
  refreshToken(refreshToken: string) {
    return api.post('/auth/refresh', { refreshToken })
  }
}
