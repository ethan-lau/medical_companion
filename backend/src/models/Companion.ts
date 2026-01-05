import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Appointment } from './Appointment';
import { PaymentRecord } from './PaymentRecord';

@Entity('companions')
export class Companion {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  phone!: string;

  @Column({ name: 'id_card', nullable: true })
  idCard?: string; // Encrypted

  @Column({ nullable: true })
  gender?: string; // 'male' | 'female'

  @Column({ nullable: true })
  age?: number;

  @Column({ type: 'text', nullable: true })
  experience?: string;

  @Column({ type: 'text', nullable: true })
  certifications?: string;

  @Column({ default: 'available' })
  status!: string; // 'available' | 'busy' | 'inactive'

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating!: number;

  @Column({ name: 'service_count', default: 0 })
  serviceCount!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => Appointment, appointment => appointment.companion)
  appointments?: Appointment[];

  @OneToMany(() => PaymentRecord, paymentRecord => paymentRecord.companion)
  paymentRecords?: PaymentRecord[];
}
