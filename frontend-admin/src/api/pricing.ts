import api from './index'

export interface PricingConfig {
  id: string
  key: string
  name: string
  value: number
  description?: string
  enabled: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface PriceCalculation {
  total: number
  breakdown: { name: string; amount: number }[]
}

export const pricingApi = {
  // 获取所有价格配置
  getList() {
    return api.get<any, { success: boolean; data: PricingConfig[] }>('/pricing')
  },

  // 获取单个配置
  getByKey(key: string) {
    return api.get<any, { success: boolean; data: PricingConfig }>(`/pricing/${key}`)
  },

  // 更新配置
  update(id: string, data: Partial<PricingConfig>) {
    return api.put<any, { success: boolean; data: PricingConfig; message: string }>(`/pricing/${id}`, data)
  },

  // 创建配置
  create(data: Partial<PricingConfig>) {
    return api.post<any, { success: boolean; data: PricingConfig; message: string }>('/pricing', data)
  },

  // 删除配置
  delete(id: string) {
    return api.delete<any, { success: boolean; message: string }>(`/pricing/${id}`)
  },

  // 计算价格
  calculate(options: { isUrgent?: boolean; isNightTime?: boolean; isWeekend?: boolean }) {
    return api.post<any, { success: boolean; data: PriceCalculation }>('/pricing/calculate', options)
  }
}
