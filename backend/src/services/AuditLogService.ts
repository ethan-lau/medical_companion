import { AppDataSource } from '../config/database';
import { AuditLog } from '../models/AuditLog';
import logger from '../config/logger';

export class AuditLogService {
  private auditLogRepository = AppDataSource.getRepository(AuditLog);

  /**
   * Create audit log entry
   */
  async createLog(data: {
    userId: string;
    action: string;
    resourceType: string;
    resourceId: string;
    details?: string;
    ipAddress?: string;
  }): Promise<AuditLog> {
    try {
      const auditLog = this.auditLogRepository.create(data);
      await this.auditLogRepository.save(auditLog);

      logger.info('Audit log created', { 
        userId: data.userId, 
        action: data.action,
        resourceType: data.resourceType 
      });

      return auditLog;
    } catch (error) {
      logger.error('Failed to create audit log', { error, data });
      throw error;
    }
  }

  /**
   * Get audit logs with filters
   */
  async getLogs(filters?: {
    userId?: string;
    action?: string;
    resourceType?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<AuditLog[]> {
    try {
      const queryBuilder = this.auditLogRepository.createQueryBuilder('audit_log');

      if (filters?.userId) {
        queryBuilder.andWhere('audit_log.userId = :userId', { userId: filters.userId });
      }
      if (filters?.action) {
        queryBuilder.andWhere('audit_log.action = :action', { action: filters.action });
      }
      if (filters?.resourceType) {
        queryBuilder.andWhere('audit_log.resourceType = :resourceType', { 
          resourceType: filters.resourceType 
        });
      }
      if (filters?.startDate) {
        queryBuilder.andWhere('audit_log.createdAt >= :startDate', { 
          startDate: filters.startDate 
        });
      }
      if (filters?.endDate) {
        queryBuilder.andWhere('audit_log.createdAt <= :endDate', { 
          endDate: filters.endDate 
        });
      }

      const logs = await queryBuilder
        .orderBy('audit_log.createdAt', 'DESC')
        .getMany();

      logger.info('Audit logs retrieved', { count: logs.length, filters });
      return logs;
    } catch (error) {
      logger.error('Failed to get audit logs', { error, filters });
      throw error;
    }
  }
}
