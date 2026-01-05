import api from './index'

export interface PriceBreakdownItem {
  name: string
  amount: number
}

export interface PaymentRecord {
  id: string
  recordNo?: string
  userId: string
  appointmentId: string
  appointment?: any
  companionId?: string
  companion?: any
  amount: number | string
  priceBreakdown?: PriceBreakdownItem[]
  status: string
  rating?: number
  comment?: string
  createdAt: string
  hospitalName?: string
  department?: string
}

export const paymentRecordApi = {
  // 获取支付记录列表
  getList(params?: any) {
    return api.get<any, { success: boolean; data: PaymentRecord[] }>('/payment-records', { params })
  },

  // 获取支付记录详情
  getDetail(id: string) {
    return api.get<any, { success: boolean; data: PaymentRecord }>(`/payment-records/${id}`)
  },

  // 更新状态
  updateStatus(id: string, status: string) {
    return api.put<any, { success: boolean }>(`/payment-records/${id}/status`, { status })
  }
}
