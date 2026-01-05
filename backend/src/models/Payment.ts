import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { PaymentRecord } from './PaymentRecord';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'payment_record_id' })
  paymentRecordId!: string;

  @Column({ name: 'prepay_id' })
  prepayId!: string;

  @Column({ name: 'transaction_id', nullable: true })
  transactionId?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: number;

  @Column({ default: 'pending' })
  status!: string; // 'pending' | 'success' | 'failed'

  @Column({ type: 'json', name: 'callback_data', nullable: true })
  callbackData?: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => PaymentRecord, paymentRecord => paymentRecord.payments)
  @JoinColumn({ name: 'payment_record_id' })
  paymentRecord?: PaymentRecord;
}
