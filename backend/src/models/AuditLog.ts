import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'operator_id' })
  operatorId!: string;

  @Column({ name: 'operator_type' })
  operatorType!: string; // 'admin' | 'system'

  @Column()
  action!: string;

  @Column({ name: 'resource_type' })
  resourceType!: string;

  @Column({ name: 'resource_id' })
  resourceId!: string;

  @Column({ type: 'json' })
  details!: any;

  @Column({ name: 'ip_address' })
  ipAddress!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
