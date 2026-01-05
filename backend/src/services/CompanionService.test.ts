import { AppDataSource } from '../config/database';
import { Companion } from '../models/Companion';
import { Appointment } from '../models/Appointment';
import { User } from '../models/User';
import { CompanionService } from './CompanionService';
import * as fc from 'fast-check';

describe('CompanionService - Property Tests', () => {
  let companionService: CompanionService;
  let companionRepository: any;
  let appointmentRepository: any;
  let userRepository: any;

  beforeAll(async () => {
    await AppDataSource.initialize();
    companionService = new CompanionService();
    companionRepository = AppDataSource.getRepository(Companion);
    appointmentRepository = AppDataSource.getRepository(Appointment);
    userRepository = AppDataSource.getRepository(User);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    // Clean up test data
    await appointmentRepository.delete({ patientName: /^test_/ });
    await companionRepository.delete({ name: /^test_/ });
    await userRepository.delete({ nickname: /^test_/ });
  });

  describe('Property 8: Companion Assignment Integrity', () => {
    it('should include companion ID, assignment time, and assigner info for any successful assignment', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            companionName: fc.string({ minLength: 2, maxLength: 20 }),
            companionPhone: fc.string({ minLength: 11, maxLength: 11 }).filter(s => /^\d+$/.test(s)),
            patientName: fc.string({ minLength: 2, maxLength: 20 }),
            patientPhone: fc.string({ minLength: 11, maxLength: 11 }).filter(s => /^\d+$/.test(s)),
            hospitalName: fc.string({ minLength: 2, maxLength: 50 }),
            department: fc.string({ minLength: 2, maxLength: 20 }),
            assignerName: fc.string({ minLength: 2, maxLength: 20 }),
          }),
          async ({ companionName, companionPhone, patientName, patientPhone, hospitalName, department, assignerName }) => {
            // Create test user
            const user = userRepository.create({
              openid: `test_openid_${Date.now()}_${Math.random()}`,
              nickname: `test_user_${Date.now()}`,
              isTestAccount: true,
            });
            await userRepository.save(user);

            // Create available companion
            const companion = companionRepository.create({
              name: `test_${companionName}`,
              phone: companionPhone,
              status: 'available',
            });
            await companionRepository.save(companion);

            // Create pending appointment
            const appointment = appointmentRepository.create({
              userId: user.id,
              hospitalName,
              hospitalAddress: 'Test Address',
              department,
              appointmentTime: new Date(Date.now() + 86400000), // Tomorrow
              patientName: `test_${patientName}`,
              patientPhone,
              patientAge: 30,
              patientGender: 'male',
              medicalCondition: 'Test condition',
              status: 'pending',
            });
            await appointmentRepository.save(appointment);

            // Record time before assignment
            const beforeAssignment = new Date();

            // Assign companion
            const result = await companionService.assignCompanion(
              appointment.id,
              companion.id,
              assignerName
            );

            // Record time after assignment
            const afterAssignment = new Date();

            // Verify assignment integrity
            expect(result.companionId).toBe(companion.id);
            expect(result.assignedBy).toBe(assignerName);
            expect(result.assignedAt).toBeDefined();
            expect(result.status).toBe('assigned');

            // Verify assignment time is within reasonable range
            expect(result.assignedAt!.getTime()).toBeGreaterThanOrEqual(beforeAssignment.getTime());
            expect(result.assignedAt!.getTime()).toBeLessThanOrEqual(afterAssignment.getTime());

            // Verify in database
            const updatedAppointment = await appointmentRepository.findOne({
              where: { id: appointment.id },
            });
            expect(updatedAppointment.companionId).toBe(companion.id);
            expect(updatedAppointment.assignedBy).toBe(assignerName);
            expect(updatedAppointment.assignedAt).toBeDefined();

            // Clean up
            await appointmentRepository.delete({ id: appointment.id });
            await companionRepository.delete({ id: companion.id });
            await userRepository.delete({ id: user.id });
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should update companion status to busy after assignment', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            companionName: fc.string({ minLength: 2, maxLength: 20 }),
            patientName: fc.string({ minLength: 2, maxLength: 20 }),
          }),
          async ({ companionName, patientName }) => {
            // Create test user
            const user = userRepository.create({
              openid: `test_openid_${Date.now()}_${Math.random()}`,
              nickname: `test_user_${Date.now()}`,
              isTestAccount: true,
            });
            await userRepository.save(user);

            // Create available companion
            const companion = companionRepository.create({
              name: `test_${companionName}`,
              phone: '13800138000',
              status: 'available',
            });
            await companionRepository.save(companion);

            // Create pending appointment
            const appointment = appointmentRepository.create({
              userId: user.id,
              hospitalName: 'Test Hospital',
              hospitalAddress: 'Test Address',
              department: 'Test Dept',
              appointmentTime: new Date(Date.now() + 86400000),
              patientName: `test_${patientName}`,
              patientPhone: '13900139000',
              patientAge: 30,
              patientGender: 'male',
              medicalCondition: 'Test condition',
              status: 'pending',
            });
            await appointmentRepository.save(appointment);

            // Assign companion
            await companionService.assignCompanion(appointment.id, companion.id, 'test_admin');

            // Verify companion status changed to busy
            const updatedCompanion = await companionRepository.findOne({
              where: { id: companion.id },
            });
            expect(updatedCompanion.status).toBe('busy');

            // Clean up
            await appointmentRepository.delete({ id: appointment.id });
            await companionRepository.delete({ id: companion.id });
            await userRepository.delete({ id: user.id });
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should reject assignment to already assigned appointment', async () => {
      // Create test user
      const user = userRepository.create({
        openid: `test_openid_${Date.now()}`,
        nickname: `test_user_${Date.now()}`,
        isTestAccount: true,
      });
      await userRepository.save(user);

      // Create two companions
      const companion1 = companionRepository.create({
        name: 'test_companion_1',
        phone: '13800138001',
        status: 'available',
      });
      await companionRepository.save(companion1);

      const companion2 = companionRepository.create({
        name: 'test_companion_2',
        phone: '13800138002',
        status: 'available',
      });
      await companionRepository.save(companion2);

      // Create pending appointment
      const appointment = appointmentRepository.create({
        userId: user.id,
        hospitalName: 'Test Hospital',
        hospitalAddress: 'Test Address',
        department: 'Test Dept',
        appointmentTime: new Date(Date.now() + 86400000),
        patientName: 'test_patient',
        patientPhone: '13900139000',
        patientAge: 30,
        patientGender: 'male',
        medicalCondition: 'Test condition',
        status: 'pending',
      });
      await appointmentRepository.save(appointment);

      // First assignment should succeed
      await companionService.assignCompanion(appointment.id, companion1.id, 'test_admin');

      // Second assignment should fail
      await expect(
        companionService.assignCompanion(appointment.id, companion2.id, 'test_admin')
      ).rejects.toThrow('APPOINTMENT_ALREADY_ASSIGNED');

      // Clean up
      await appointmentRepository.delete({ id: appointment.id });
      await companionRepository.delete({ id: companion1.id });
      await companionRepository.delete({ id: companion2.id });
      await userRepository.delete({ id: user.id });
    });
  });
});
