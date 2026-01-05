import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Appointment } from './Appointment';
import { PaymentRecord } from './PaymentRecord';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  openid!: string;

  @Column({ nullable: true })
  unionid?: string;

  @Column()
  nickname!: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ name: 'is_test_account', default: false })
  isTestAccount!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => Appointment, appointment => appointment.user)
  appointments?: Appointment[];

  @OneToMany(() => PaymentRecord, paymentRecord => paymentRecord.user)
  paymentRecords?: PaymentRecord[];
}
