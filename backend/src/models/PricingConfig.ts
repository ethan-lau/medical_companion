import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('pricing_configs')
export class PricingConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  key!: string; // 配置键名，如 'base_price', 'urgent_fee', 'night_fee'

  @Column()
  name!: string; // 配置名称，如 '基础服务费'

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value!: number; // 配置值（金额）

  @Column({ type: 'text', nullable: true })
  description?: string; // 配置说明

  @Column({ default: true })
  enabled!: boolean; // 是否启用

  @Column({ default: 0 })
  sortOrder!: number; // 排序

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
