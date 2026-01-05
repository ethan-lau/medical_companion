import api from './index'

export interface WeChatLoginParams {
  code: string
}

export interface WeChatLoginResponse {
  success: boolean
  data: {
    token: string
    refreshToken: string
    userInfo: {
      id: string
      openid: string
      nickname: string
      avatar?: string
      phone?: string
      createdAt?: string
    }
  }
}

export const authApi = {
  // 微信登录
  wechatLogin(params: WeChatLoginParams) {
    return api.post<any, WeChatLoginResponse>('/auth/wechat', params)
  },

  // 开发环境登录（绕过微信OAuth）
  devLogin() {
    return api.post<any, WeChatLoginResponse>('/auth/dev-login', {})
  },

  // 刷新令牌
  refreshToken(refreshToken: string) {
    return api.post('/auth/refresh', { refreshToken })
  }
}
