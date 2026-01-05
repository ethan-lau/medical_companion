import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { Appointment } from '../models/Appointment';
import { PaymentRecord } from '../models/PaymentRecord';
import { Companion } from '../models/Companion';
import logger from '../config/logger';

export class StatsController {
  /**
   * GET /api/stats/dashboard - Get dashboard statistics
   */
  getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const appointmentRepo = AppDataSource.getRepository(Appointment);
      const paymentRecordRepo = AppDataSource.getRepository(PaymentRecord);
      const companionRepo = AppDataSource.getRepository(Companion);

      // Get today's date range
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Today's appointments
      const todayAppointments = await appointmentRepo
        .createQueryBuilder('appointment')
        .where('appointment.created_at >= :today', { today })
        .andWhere('appointment.created_at < :tomorrow', { tomorrow })
        .getCount();

      // Today's payment records
      const todayPaymentRecords = await paymentRecordRepo
        .createQueryBuilder('payment_record')
        .where('payment_record.created_at >= :today', { today })
        .andWhere('payment_record.created_at < :tomorrow', { tomorrow })
        .getCount();

      // Today's revenue
      const todayRevenueResult = await paymentRecordRepo
        .createQueryBuilder('payment_record')
        .select('SUM(payment_record.amount)', 'total')
        .where('payment_record.created_at >= :today', { today })
        .andWhere('payment_record.created_at < :tomorrow', { tomorrow })
        .andWhere('payment_record.status IN (:...statuses)', { statuses: ['paid', 'completed', 'rated'] })
        .getRawOne();
      const todayRevenue = parseFloat(todayRevenueResult?.total || '0');

      // Available companions
      const availableCompanions = await companionRepo.count({ where: { status: 'available' } });

      // Total counts
      const totalAppointments = await appointmentRepo.count();
      const totalPaymentRecords = await paymentRecordRepo.count();
      const totalCompanions = await companionRepo.count();

      // Payment record status distribution
      const paymentRecordStatusCounts = await paymentRecordRepo
        .createQueryBuilder('payment_record')
        .select('payment_record.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .groupBy('payment_record.status')
        .getRawMany();

      const paymentRecordStatusDistribution = paymentRecordStatusCounts.map(item => ({
        name: getStatusName(item.status),
        value: parseInt(item.count)
      }));

      // Weekly trend (last 7 days)
      const weeklyTrend = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const dayAppointments = await appointmentRepo
          .createQueryBuilder('appointment')
          .where('appointment.created_at >= :date', { date })
          .andWhere('appointment.created_at < :nextDate', { nextDate })
          .getCount();

        const dayPaymentRecords = await paymentRecordRepo
          .createQueryBuilder('payment_record')
          .where('payment_record.created_at >= :date', { date })
          .andWhere('payment_record.created_at < :nextDate', { nextDate })
          .getCount();

        const dayRevenueResult = await paymentRecordRepo
          .createQueryBuilder('payment_record')
          .select('SUM(payment_record.amount)', 'total')
          .where('payment_record.created_at >= :date', { date })
          .andWhere('payment_record.created_at < :nextDate', { nextDate })
          .andWhere('payment_record.status IN (:...statuses)', { statuses: ['paid', 'completed', 'rated'] })
          .getRawOne();

        weeklyTrend.push({
          date: date.toISOString().split('T')[0],
          dayName: getDayName(date.getDay()),
          appointments: dayAppointments,
          paymentRecords: dayPaymentRecords,
          revenue: parseFloat(dayRevenueResult?.total || '0')
        });
      }

      // Pending appointments count
      const pendingAppointments = await appointmentRepo.count({ where: { status: 'pending' } });

      res.json({
        success: true,
        data: {
          today: {
            appointments: todayAppointments,
            paymentRecords: todayPaymentRecords,
            revenue: todayRevenue,
            availableCompanions
          },
          total: {
            appointments: totalAppointments,
            paymentRecords: totalPaymentRecords,
            companions: totalCompanions
          },
          paymentRecordStatusDistribution,
          weeklyTrend,
          pendingAppointments
        }
      });
    } catch (error) {
      logger.error('Get dashboard stats failed', { error });
      res.status(500).json({
        success: false,
        error: 'INTERNAL_ERROR',
        message: 'Failed to get dashboard statistics'
      });
    }
  };
}

function getStatusName(status: string): string {
  const statusMap: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
    rated: '已评价'
  };
  return statusMap[status] || status;
}

function getDayName(day: number): string {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[day];
}
