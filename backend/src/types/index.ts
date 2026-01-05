// User types
export interface UserInfo {
  id: string;
  openid: string;
  nickname: string;
  avatar?: string;
  phone?: string;
  isTestAccount: boolean;
  createdAt: Date;
}

// Appointment types
export interface AppointmentData {
  hospitalName: string;
  hospitalAddress: string;
  department: string;
  appointmentTime: Date;
  patientName: string;
  patientPhone: string;
  patientAge: number;
  patientGender: string;
  medicalCondition: string;
  specialRequirements?: string;
}

export type AppointmentStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

// Order types
export type OrderStatus = 'unpaid' | 'paid' | 'refunding' | 'refunded' | 'completed';

export interface OrderData {
  appointmentId: string;
  userId: string;
  companionId: string;
  amount: number;
}

// Companion types
export interface CompanionData {
  name: string;
  phone: string;
  idCard: string;
}

export type CompanionStatus = 'active' | 'inactive';

// Notification types
export type NotificationType = 'wechat_message' | 'sms';
export type NotificationStatus = 'pending' | 'sent' | 'failed';

// Payment types
export type PaymentStatus = 'pending' | 'success' | 'failed';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp?: string;
  requestId?: string;
}

// Auth types
export interface TokenPayload {
  userId: string;
  role: string;
  isTestAccount?: boolean;
}

export interface AuthResult {
  token: string;
  refreshToken?: string;
  userInfo?: UserInfo;
  isNewUser?: boolean;
  isTestMode?: boolean;
}
