export interface User {
  id: string
  openid: string
  nickname: string
  avatar?: string
  phone?: string
  createdAt?: string
}

export interface Companion {
  id: string
  name: string
  gender: string
  age: number
  phone: string
  experience: number
  certifications?: string
  rating?: number
  status: 'available' | 'busy' | 'inactive'
}

export interface Appointment {
  id: string
  userId: string
  companionId?: string
  companion?: Companion
  paymentRecord?: PaymentRecord
  patientName: string
  patientPhone: string
  patientAge: number
  patientGender: string
  medicalCondition: string
  hospitalName: string
  hospitalAddress: string
  department: string
  appointmentTime: string
  specialRequirements?: string
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

export interface CreateAppointmentParams {
  patientName: string
  patientPhone: string
  patientIdCard: string
  hospital: string
  department: string
  appointmentDate: string
  appointmentTime: string
  serviceType: string
  specialRequirements?: string
}

export interface PriceBreakdownItem {
  name: string
  amount: number
}

export interface PaymentRecord {
  id: string
  recordNo?: string
  userId: string
  appointmentId: string
  appointment?: Appointment
  companionId?: string
  companion?: Companion
  amount: number
  priceBreakdown?: PriceBreakdownItem[]
  status: 'pending' | 'paid' | 'in_progress' | 'completed' | 'cancelled' | 'rated'
  rating?: number
  comment?: string
  createdAt: string
  updatedAt: string
}

// 保留 Order 作为 PaymentRecord 的别名以兼容旧代码
export type Order = PaymentRecord

export interface RatePaymentRecordParams {
  rating: number
  comment?: string
}

// 保留旧的类型名以兼容
export type RateOrderParams = RatePaymentRecordParams
