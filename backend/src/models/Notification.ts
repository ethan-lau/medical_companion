import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', nullable: true })
  userId?: string;

  @Column({ name: 'companion_id', nullable: true })
  companionId?: string;

  @Column()
  type!: string; // 'wechat_message' | 'sms'

  @Column()
  template!: string;

  @Column({ type: 'json' })
  content!: any;

  @Column({ nullable: true })
  phone?: string;

  @Column({ default: 'pending' })
  status!: string; // 'pending' | 'sent' | 'failed'

  @Column({ type: 'text', name: 'error_message', nullable: true })
  errorMessage?: string;

  @Column({ name: 'sent_at', type: 'datetime', nullable: true })
  sentAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
