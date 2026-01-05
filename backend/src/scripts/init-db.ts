import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import logger from '../config/logger';

async function initializeDatabase() {
  try {
    logger.info('Initializing database...');
    
    await AppDataSource.initialize();
    logger.info('Database initialized successfully');
    
    // Synchronize will create tables based on entities
    await AppDataSource.synchronize();
    logger.info('Database schema synchronized');
    
    await AppDataSource.destroy();
    logger.info('Database connection closed');
    
    process.exit(0);
  } catch (error) {
    logger.error('Error initializing database', { error });
    process.exit(1);
  }
}

initializeDatabase();
