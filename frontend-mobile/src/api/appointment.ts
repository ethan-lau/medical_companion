import api from './index'
import type { Appointment, CreateAppointmentParams } from '../types'

export const appointmentApi = {
  // 创建预约
  create(params: CreateAppointmentParams) {
    return api.post<any, { success: boolean; data: Appointment }>('/appointments', params)
  },

  // 获取预约列表
  getList(params?: { status?: string; page?: number; limit?: number }) {
    return api.get<any, { success: boolean; data: Appointment[] }>('/appointments', { params })
  },

  // 获取预约详情
  getDetail(id: string) {
    return api.get<any, { success: boolean; data: Appointment }>(`/appointments/${id}`)
  },

  // 取消预约
  cancel(id: string) {
    return api.put<any, { success: boolean }>(`/appointments/${id}/cancel`)
  }
}
