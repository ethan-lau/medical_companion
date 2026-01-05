import 'reflect-metadata';
import { DataSource } from 'typeorm';
import config from './env';
import logger from './logger';
import { User, Admin, Companion, Appointment, PaymentRecord, Payment, Notification, AuditLog, PricingConfig } from '../models';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: config.nodeEnv === 'development', // Auto-create tables in development
  logging: config.nodeEnv === 'development',
  entities: [User, Admin, Companion, Appointment, PaymentRecord, Payment, Notification, AuditLog, PricingConfig],
  migrations: [],
  subscribers: [],
});

export const initializeDatabase = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    logger.info('Database connection established successfully');
  } catch (error) {
    logger.error('Error during database initialization', { error });
    throw error;
  }
};
