import api from './index'

export interface Companion {
  id: string
  name: string
  gender: string
  age: number
  phone: string
  experience: string | number
  certifications?: string
  status: 'available' | 'busy' | 'inactive'
  createdAt: string
  orderCount?: number
  rating?: number | string
  serviceCount?: number
}

export interface CreateCompanionParams {
  name: string
  gender: string
  age: number
  phone: string
  experience: number
  certifications?: string
}

export const companionApi = {
  // 创建陪诊员
  create(params: CreateCompanionParams) {
    return api.post<any, { success: boolean; data: Companion }>('/companions', params)
  },

  // 获取陪诊员列表
  getList(params?: any) {
    return api.get<any, { success: boolean; data: Companion[] }>('/companions', { params })
  },

  // 获取陪诊员详情
  getDetail(id: string) {
    return api.get<any, { success: boolean; data: Companion }>(`/companions/${id}`)
  },

  // 更新陪诊员
  update(id: string, params: Partial<CreateCompanionParams>) {
    return api.put<any, { success: boolean }>(`/companions/${id}`, params)
  },

  // 删除陪诊员
  delete(id: string) {
    return api.delete<any, { success: boolean }>(`/companions/${id}`)
  }
}
