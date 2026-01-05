import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import logger from '../config/logger';
import { Admin } from '../models/Admin';
import { User } from '../models/User';
import { Companion } from '../models/Companion';
import { Appointment } from '../models/Appointment';
import { PaymentRecord } from '../models/PaymentRecord';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

async function seedData() {
  try {
    logger.info('Seeding database...');
    
    await AppDataSource.initialize();
    
    // Create default admin user
    const adminRepository = AppDataSource.getRepository(Admin);
    const userRepository = AppDataSource.getRepository(User);
    const companionRepository = AppDataSource.getRepository(Companion);
    const appointmentRepository = AppDataSource.getRepository(Appointment);
    const paymentRecordRepository = AppDataSource.getRepository(PaymentRecord);
    
    // 1. Create admin
    const existingAdmin = await adminRepository.findOne({ where: { username: 'admin' } });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash('admin123', 10);
      const admin = adminRepository.create({
        username: 'admin',
        passwordHash,
        name: '系统管理员',
        role: 'super_admin'
      });
      await adminRepository.save(admin);
      logger.info('Default admin user created');
    }

    // 2. Create test users
    const users: User[] = [];
    const userNames = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
    for (let i = 0; i < userNames.length; i++) {
      const existingUser = await userRepository.findOne({ where: { openid: `test_openid_${i + 1}` } });
      if (!existingUser) {
        const user = userRepository.create({
          openid: `test_openid_${i + 1}`,
          nickname: userNames[i],
          phone: `138${String(i + 1).padStart(8, '0')}`,
          isTestAccount: true
        });
        const savedUser = await userRepository.save(user);
        users.push(savedUser);
      } else {
        users.push(existingUser);
      }
    }
    logger.info(`${users.length} test users ready`);

    // 3. Create companions
    const companions: Companion[] = [];
    const companionData = [
      { name: '陈护士', phone: '13900000001', gender: '女', age: 28, experience: '5年三甲医院护理经验', status: 'available', rating: 4.9, serviceCount: 156 },
      { name: '王医助', phone: '13900000002', gender: '男', age: 32, experience: '8年医疗陪护经验', status: 'available', rating: 4.8, serviceCount: 203 },
      { name: '李护理', phone: '13900000003', gender: '女', age: 26, experience: '3年专业陪诊经验', status: 'busy', rating: 4.7, serviceCount: 89 },
      { name: '张医护', phone: '13900000004', gender: '男', age: 35, experience: '10年医疗行业经验', status: 'available', rating: 4.95, serviceCount: 312 },
      { name: '刘护士', phone: '13900000005', gender: '女', age: 30, experience: '6年护理经验', status: 'available', rating: 4.6, serviceCount: 127 },
      { name: '赵医助', phone: '13900000006', gender: '男', age: 29, experience: '4年陪诊经验', status: 'inactive', rating: 4.5, serviceCount: 78 },
      { name: '孙护理', phone: '13900000007', gender: '女', age: 27, experience: '3年专业护理', status: 'available', rating: 4.85, serviceCount: 95 },
      { name: '周医护', phone: '13900000008', gender: '男', age: 33, experience: '7年医疗服务经验', status: 'busy', rating: 4.75, serviceCount: 186 },
    ];

    for (const data of companionData) {
      const existing = await companionRepository.findOne({ where: { phone: data.phone } });
      if (!existing) {
        const companion = companionRepository.create(data);
        const saved = await companionRepository.save(companion);
        companions.push(saved);
      } else {
        companions.push(existing);
      }
    }
    logger.info(`${companions.length} companions ready`);

    // 4. Create appointments and payment records
    const hospitals = [
      { name: '北京协和医院', address: '北京市东城区帅府园1号' },
      { name: '北京大学第一医院', address: '北京市西城区西什库大街8号' },
      { name: '中日友好医院', address: '北京市朝阳区樱花园东街' },
      { name: '北京天坛医院', address: '北京市丰台区南四环西路119号' },
      { name: '北京朝阳医院', address: '北京市朝阳区工人体育场南路8号' },
    ];
    const departments = ['内科', '外科', '骨科', '神经内科', '心血管科', '消化科', '呼吸科', '妇科'];
    const statuses = ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'];
    const paymentRecordStatuses = ['pending', 'paid', 'in_progress', 'completed', 'rated'];

    // Check existing appointments count
    const existingAppointmentCount = await appointmentRepository.count();
    if (existingAppointmentCount < 20) {
      // Create 30 appointments
      for (let i = 0; i < 30; i++) {
        const user = users[i % users.length];
        const hospital = hospitals[i % hospitals.length];
        const department = departments[i % departments.length];
        const status = statuses[i % statuses.length];
        
        // Random date within last 30 days to next 14 days
        const daysOffset = Math.floor(Math.random() * 44) - 30;
        const appointmentTime = new Date();
        appointmentTime.setDate(appointmentTime.getDate() + daysOffset);
        appointmentTime.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0);

        const appointment = appointmentRepository.create({
          userId: user.id,
          hospitalName: hospital.name,
          hospitalAddress: hospital.address,
          department,
          appointmentTime,
          patientName: user.nickname,
          patientPhone: user.phone || `138${String(i).padStart(8, '0')}`,
          patientAge: 25 + Math.floor(Math.random() * 50),
          patientGender: Math.random() > 0.5 ? '男' : '女',
          medicalCondition: ['头痛头晕', '腰腿疼痛', '胸闷气短', '消化不良', '体检复查'][i % 5],
          specialRequirements: i % 3 === 0 ? '需要轮椅' : undefined,
          status,
        });

        // Assign companion for non-pending appointments
        if (status !== 'pending' && status !== 'cancelled') {
          const companion = companions[i % companions.length];
          appointment.companionId = companion.id;
          appointment.assignedAt = new Date(appointmentTime.getTime() - 24 * 60 * 60 * 1000);
          appointment.assignedBy = 'admin';
        }

        const savedAppointment = await appointmentRepository.save(appointment);

        // Create payment record for assigned/in_progress/completed appointments
        if (status !== 'pending' && status !== 'cancelled' && appointment.companionId) {
          const recordStatus = status === 'assigned' ? 'pending' : 
                             status === 'in_progress' ? 'paid' : 
                             (Math.random() > 0.3 ? 'rated' : 'completed');
          
          const paymentRecord = paymentRecordRepository.create({
            recordNo: `PAY${Date.now()}${String(i).padStart(4, '0')}`,
            appointmentId: savedAppointment.id,
            userId: user.id,
            companionId: appointment.companionId,
            amount: 200 + Math.floor(Math.random() * 300),
            status: recordStatus,
            paidAt: recordStatus !== 'pending' ? new Date() : undefined,
            completedAt: (recordStatus === 'completed' || recordStatus === 'rated') ? new Date() : undefined,
            rating: recordStatus === 'rated' ? 4 + Math.random() : undefined,
            comment: recordStatus === 'rated' ? ['服务很好，很专业', '陪诊员很耐心', '非常满意', '下次还会选择'][i % 4] : undefined,
          });
          await paymentRecordRepository.save(paymentRecord);
        }
      }
      logger.info('30 appointments and related payment records created');
    } else {
      logger.info('Appointments already exist, checking for missing payment records...');
      
      // Create payment records for existing appointments that have companions but no payment records
      const appointmentsWithCompanions = await appointmentRepository.find({
        where: [
          { status: 'assigned' },
          { status: 'in_progress' },
          { status: 'completed' }
        ],
        relations: ['user']
      });
      
      let recordsCreated = 0;
      for (let i = 0; i < appointmentsWithCompanions.length; i++) {
        const appointment = appointmentsWithCompanions[i];
        if (!appointment.companionId) continue;
        
        // Check if payment record already exists for this appointment
        const existingRecord = await paymentRecordRepository.findOne({ 
          where: { appointmentId: appointment.id } 
        });
        
        if (!existingRecord) {
          const recordStatus = appointment.status === 'assigned' ? 'pending' : 
                             appointment.status === 'in_progress' ? 'paid' : 
                             (Math.random() > 0.3 ? 'rated' : 'completed');
          
          const paymentRecord = paymentRecordRepository.create({
            recordNo: `PAY${Date.now()}${String(i).padStart(4, '0')}`,
            appointmentId: appointment.id,
            userId: appointment.userId,
            companionId: appointment.companionId,
            amount: 200 + Math.floor(Math.random() * 300),
            status: recordStatus,
            paidAt: recordStatus !== 'pending' ? new Date() : undefined,
            completedAt: (recordStatus === 'completed' || recordStatus === 'rated') ? new Date() : undefined,
            rating: recordStatus === 'rated' ? 4 + Math.random() : undefined,
            comment: recordStatus === 'rated' ? ['服务很好，很专业', '陪诊员很耐心', '非常满意', '下次还会选择'][i % 4] : undefined,
          });
          await paymentRecordRepository.save(paymentRecord);
          recordsCreated++;
        }
      }
      
      if (recordsCreated > 0) {
        logger.info(`Created ${recordsCreated} payment records for existing appointments`);
      } else {
        logger.info('All appointments already have payment records');
      }
    }
    
    await AppDataSource.destroy();
    logger.info('Database seeding completed');
    
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database', { error });
    process.exit(1);
  }
}

seedData();
