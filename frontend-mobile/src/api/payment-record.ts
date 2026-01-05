import api from './index'
import type { PaymentRecord, RatePaymentRecordParams } from '../types'

export const paymentRecordApi = {
  // 创建支付记录
  create(appointmentId: string) {
    return api.post<any, { success: boolean; data: PaymentRecord }>('/payment-records', { appointmentId })
  },

  // 获取支付记录列表
  getList(params?: { status?: string; page?: number; limit?: number }) {
    return api.get<any, { success: boolean; data: PaymentRecord[] }>('/payment-records', { params })
  },

  // 获取支付记录详情
  getDetail(id: string) {
    return api.get<any, { success: boolean; data: PaymentRecord }>(`/payment-records/${id}`)
  },

  // 支付
  pay(id: string) {
    return api.post<any, { success: boolean; data: any }>(`/payment-records/${id}/pay`)
  },

  // 更新状态
  updateStatus(id: string, status: string) {
    return api.put<any, { success: boolean; data: PaymentRecord }>(`/payment-records/${id}/status`, { status })
  },

  // 评价
  rate(id: string, params: RatePaymentRecordParams) {
    return api.post<any, { success: boolean }>(`/payment-records/${id}/rate`, params)
  }
}
