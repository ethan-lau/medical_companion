import api from './index'

export interface Appointment {
  id: string
  userId: string
  companionId?: string
  companion?: any
  patientName: string
  patientPhone: string
  patientAge: number
  patientGender: string
  hospitalName: string
  hospitalAddress: string
  department: string
  appointmentTime: string
  medicalCondition: string
  specialRequirements?: string
  status: string
  createdAt: string
  updatedAt: string
}

export const appointmentApi = {
  // 获取预约列表
  getList(params?: any) {
    return api.get<any, { success: boolean; data: Appointment[] }>('/appointments', { params })
  },

  // 获取预约详情
  getDetail(id: string) {
    return api.get<any, { success: boolean; data: Appointment }>(`/appointments/${id}`)
  },

  // 分配陪诊员
  assign(id: string, companionId: string) {
    return api.post<any, { success: boolean }>(`/appointments/${id}/assign`, { companionId })
  }
}
