import api from './index'

export interface DashboardStats {
  today: {
    appointments: number
    orders: number
    revenue: number
    availableCompanions: number
  }
  total: {
    appointments: number
    orders: number
    companions: number
  }
  orderStatusDistribution: Array<{ name: string; value: number }>
  weeklyTrend: Array<{
    date: string
    dayName: string
    appointments: number
    orders: number
    revenue: number
  }>
  pendingAppointments: number
}

export const statsApi = {
  // 获取仪表板统计数据
  getDashboardStats() {
    return api.get<any, { success: boolean; data: DashboardStats }>('/stats/dashboard')
  }
}
