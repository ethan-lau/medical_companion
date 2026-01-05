import 'reflect-metadata';
import app from './app';
import config from './config/env';
import logger from './config/logger';
import { initializeDatabase } from './config/database';
import { PricingService } from './services/PricingService';

const PORT = config.port;

const startServer = async () => {
  try {
    // Initialize database connection
    await initializeDatabase();
    
    // Initialize default pricing configs
    const pricingService = new PricingService();
    await pricingService.initDefaultConfigs();
    
    // Start server
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`, {
        environment: config.nodeEnv,
        port: PORT,
      });
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  process.exit(0);
});
