import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToOne, OneToMany } from 'typeorm';
import { User } from './User';
import { Companion } from './Companion';
import { Appointment } from './Appointment';
import { Payment } from './Payment';

@Entity('payment_records')
export class PaymentRecord {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'record_no', unique: true })
  recordNo!: string;

  @Column({ name: 'appointment_id' })
  appointmentId!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'companion_id' })
  companionId!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ name: 'price_breakdown', type: 'json', nullable: true })
  priceBreakdown?: { name: string; amount: number }[];

  @Column({ default: 'pending' })
  status!: string; // 'pending' | 'paid' | 'in_progress' | 'completed' | 'cancelled' | 'rated'

  @Column({ name: 'payment_method', default: 'wechat_pay' })
  paymentMethod!: string;

  @Column({ name: 'transaction_id', nullable: true })
  transactionId?: string;

  @Column({ name: 'paid_at', type: 'datetime', nullable: true })
  paidAt?: Date;

  @Column({ name: 'completed_at', type: 'datetime', nullable: true })
  completedAt?: Date;

  @Column({ nullable: true })
  rating?: number;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => User, user => user.paymentRecords)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => Companion, companion => companion.paymentRecords)
  @JoinColumn({ name: 'companion_id' })
  companion?: Companion;

  @OneToOne(() => Appointment, appointment => appointment.paymentRecord)
  @JoinColumn({ name: 'appointment_id' })
  appointment?: Appointment;

  @OneToMany(() => Payment, payment => payment.paymentRecord)
  payments?: Payment[];
}
