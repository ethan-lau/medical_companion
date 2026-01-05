import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import logger from '../config/logger';
import { User } from '../models/User';
import { Companion } from '../models/Companion';
import { Appointment } from '../models/Appointment';
import { PaymentRecord } from '../models/PaymentRecord';

async function seedRecentData() {
  try {
    logger.info('Creating recent data for the last 7 days...');
    
    await AppDataSource.initialize();
    
    const userRepository = AppDataSource.getRepository(User);
    const companionRepository = AppDataSource.getRepository(Companion);
    const appointmentRepository = AppDataSource.getRepository(Appointment);
    const paymentRecordRepository = AppDataSource.getRepository(PaymentRecord);
    
    // Get existing users and companions
    const users = await userRepository.find({ where: { isTestAccount: true } });
    const companions = await companionRepository.find();
    
    if (users.length === 0 || companions.length === 0) {
      logger.error('No users or companions found. Run db:seed first.');
      process.exit(1);
    }

    const hospitals = [
      { name: '北京协和医院', address: '北京市东城区帅府园1号' },
      { name: '北京大学第一医院', address: '北京市西城区西什库大街8号' },
      { name: '中日友好医院', address: '北京市朝阳区樱花园东街' },
      { name: '北京天坛医院', address: '北京市丰台区南四环西路119号' },
      { name: '北京朝阳医院', address: '北京市朝阳区工人体育场南路8号' },
    ];
    const departments = ['内科', '外科', '骨科', '神经内科', '心血管科', '消化科', '呼吸科', '妇科'];
    const conditions = ['头痛头晕', '腰腿疼痛', '胸闷气短', '消化不良', '体检复查', '感冒发烧', '皮肤过敏', '关节疼痛'];
    const comments = ['服务很好，很专业', '陪诊员很耐心', '非常满意', '下次还会选择', '态度很好', '很细心', '推荐给朋友'];

    // 为最近7天每天创建不同数量的预约和订单
    // 模拟业务增长趋势
    const dailyData = [
      { day: -6, appointments: 5, completedRatio: 0.6 },   // 6天前
      { day: -5, appointments: 7, completedRatio: 0.7 },   // 5天前
      { day: -4, appointments: 6, completedRatio: 0.65 },  // 4天前
      { day: -3, appointments: 9, completedRatio: 0.75 },  // 3天前
      { day: -2, appointments: 8, completedRatio: 0.7 },   // 2天前
      { day: -1, appointments: 12, completedRatio: 0.8 },  // 昨天
      { day: 0, appointments: 15, completedRatio: 0.5 },   // 今天
    ];

    let totalAppointments = 0;
    let totalPaymentRecords = 0;

    for (const dayConfig of dailyData) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayConfig.day);
      targetDate.setHours(0, 0, 0, 0);

      for (let i = 0; i < dayConfig.appointments; i++) {
        const user = users[Math.floor(Math.random() * users.length)];
        const companion = companions[Math.floor(Math.random() * companions.length)];
        const hospital = hospitals[Math.floor(Math.random() * hospitals.length)];
        const department = departments[Math.floor(Math.random() * departments.length)];
        
        // 设置预约时间为当天的随机时间
        const appointmentTime = new Date(targetDate);
        appointmentTime.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), 0, 0);

        // 根据完成比例决定状态
        const rand = Math.random();
        let status: string;
        if (dayConfig.day === 0) {
          // 今天的预约：部分待分配，部分进行中
          status = rand < 0.3 ? 'pending' : rand < 0.6 ? 'assigned' : 'in_progress';
        } else if (dayConfig.day === -1) {
          // 昨天的预约：大部分已完成
          status = rand < 0.1 ? 'pending' : rand < 0.2 ? 'in_progress' : 'completed';
        } else {
          // 更早的预约：基本都已完成
          status = rand < dayConfig.completedRatio ? 'completed' : (rand < 0.9 ? 'in_progress' : 'cancelled');
        }

        const appointment = appointmentRepository.create({
          userId: user.id,
          hospitalName: hospital.name,
          hospitalAddress: hospital.address,
          department,
          appointmentTime,
          patientName: user.nickname,
          patientPhone: user.phone || `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
          patientAge: 20 + Math.floor(Math.random() * 60),
          patientGender: Math.random() > 0.5 ? '男' : '女',
          medicalCondition: conditions[Math.floor(Math.random() * conditions.length)],
          specialRequirements: Math.random() > 0.7 ? '需要轮椅' : undefined,
          status,
          createdAt: appointmentTime,
        });

        // 非待分配和取消的预约分配陪诊员
        if (status !== 'pending' && status !== 'cancelled') {
          appointment.companionId = companion.id;
          appointment.assignedAt = new Date(appointmentTime.getTime() - 2 * 60 * 60 * 1000);
          appointment.assignedBy = 'admin';
        }

        const savedAppointment = await appointmentRepository.save(appointment);
        totalAppointments++;

        // 为已分配的预约创建支付记录
        if (status !== 'pending' && status !== 'cancelled' && appointment.companionId) {
          let recordStatus: string;
          if (status === 'assigned') {
            recordStatus = Math.random() > 0.5 ? 'pending' : 'paid';
          } else if (status === 'in_progress') {
            recordStatus = 'paid';
          } else {
            recordStatus = Math.random() > 0.4 ? 'rated' : 'completed';
          }

          const amount = 150 + Math.floor(Math.random() * 350);
          const recordTime = new Date(appointmentTime);
          
          const paymentRecord = paymentRecordRepository.create({
            recordNo: `PAY${recordTime.getTime()}${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
            appointmentId: savedAppointment.id,
            userId: user.id,
            companionId: appointment.companionId,
            amount,
            status: recordStatus,
            createdAt: recordTime,
            paidAt: recordStatus !== 'pending' ? new Date(recordTime.getTime() + 30 * 60 * 1000) : undefined,
            completedAt: (recordStatus === 'completed' || recordStatus === 'rated') ? new Date(recordTime.getTime() + 4 * 60 * 60 * 1000) : undefined,
            rating: recordStatus === 'rated' ? 4 + Math.random() : undefined,
            comment: recordStatus === 'rated' ? comments[Math.floor(Math.random() * comments.length)] : undefined,
          });
          
          await paymentRecordRepository.save(paymentRecord);
          totalPaymentRecords++;
        }
      }
      
      logger.info(`Day ${dayConfig.day}: Created ${dayConfig.appointments} appointments`);
    }
    
    logger.info(`Total: ${totalAppointments} appointments, ${totalPaymentRecords} payment records created`);
    
    await AppDataSource.destroy();
    logger.info('Recent data seeding completed');
    
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding recent data', { error });
    process.exit(1);
  }
}

seedRecentData();
