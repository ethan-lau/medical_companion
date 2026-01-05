import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { User } from './User';
import { Companion } from './Companion';
import { PaymentRecord } from './PaymentRecord';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'companion_id', nullable: true })
  companionId?: string;

  @Column({ name: 'hospital_name' })
  hospitalName!: string;

  @Column({ name: 'hospital_address' })
  hospitalAddress!: string;

  @Column()
  department!: string;

  @Column({ name: 'appointment_time', type: 'datetime' })
  appointmentTime!: Date;

  @Column({ name: 'patient_name' })
  patientName!: string;

  @Column({ name: 'patient_phone' })
  patientPhone!: string;

  @Column({ name: 'patient_age' })
  patientAge!: number;

  @Column({ name: 'patient_gender' })
  patientGender!: string;

  @Column({ type: 'text', name: 'medical_condition' })
  medicalCondition!: string;

  @Column({ type: 'text', name: 'special_requirements', nullable: true })
  specialRequirements?: string;

  @Column({ default: 'pending' })
  status!: string; // 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'

  @Column({ name: 'assigned_at', type: 'datetime', nullable: true })
  assignedAt?: Date;

  @Column({ name: 'assigned_by', nullable: true })
  assignedBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => User, user => user.appointments)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => Companion, companion => companion.appointments)
  @JoinColumn({ name: 'companion_id' })
  companion?: Companion;

  @OneToOne(() => PaymentRecord, paymentRecord => paymentRecord.appointment)
  paymentRecord?: PaymentRecord;
}
