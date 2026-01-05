import { Request, Response } from 'express';
import { PricingService } from '../services/PricingService';
import logger from '../config/logger';

export class PricingController {
  private pricingService = new PricingService();

  /**
   * GET /api/pricing - 获取所有价格配置
   */
  getAllConfigs = async (req: Request, res: Response): Promise<void> => {
    try {
      const configs = await this.pricingService.getAllConfigs();
      res.json({ success: true, data: configs });
    } catch (error) {
      logger.error('Get pricing configs failed', { error });
      res.status(500).json({ success: false, error: 'INTERNAL_ERROR', message: '获取价格配置失败' });
    }
  };

  /**
   * GET /api/pricing/:key - 根据key获取配置
   */
  getConfigByKey = async (req: Request, res: Response): Promise<void> => {
    try {
      const { key } = req.params;
      const config = await this.pricingService.getConfigByKey(key);
      
      if (!config) {
        res.status(404).json({ success: false, error: 'CONFIG_NOT_FOUND', message: '配置不存在' });
        return;
      }

      res.json({ success: true, data: config });
    } catch (error) {
      logger.error('Get pricing config failed', { error, key: req.params.key });
      res.status(500).json({ success: false, error: 'INTERNAL_ERROR', message: '获取价格配置失败' });
    }
  };

  /**
   * PUT /api/pricing/:id - 更新价格配置
   */
  updateConfig = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, value, description, enabled } = req.body;

      const config = await this.pricingService.updateConfig(id, { name, value, description, enabled });
      res.json({ success: true, data: config, message: '更新成功' });
    } catch (error: any) {
      logger.error('Update pricing config failed', { error, id: req.params.id });
      
      if (error.message === 'CONFIG_NOT_FOUND') {
        res.status(404).json({ success: false, error: 'CONFIG_NOT_FOUND', message: '配置不存在' });
        return;
      }

      res.status(500).json({ success: false, error: 'INTERNAL_ERROR', message: '更新价格配置失败' });
    }
  };

  /**
   * POST /api/pricing - 创建新配置
   */
  createConfig = async (req: Request, res: Response): Promise<void> => {
    try {
      const { key, name, value, description } = req.body;

      if (!key || !name || value === undefined) {
        res.status(400).json({ success: false, error: 'MISSING_FIELDS', message: '缺少必填字段' });
        return;
      }

      const config = await this.pricingService.createConfig({ key, name, value, description });
      res.status(201).json({ success: true, data: config, message: '创建成功' });
    } catch (error: any) {
      logger.error('Create pricing config failed', { error, body: req.body });
      
      if (error.message === 'CONFIG_KEY_EXISTS') {
        res.status(400).json({ success: false, error: 'CONFIG_KEY_EXISTS', message: '配置键名已存在' });
        return;
      }

      res.status(500).json({ success: false, error: 'INTERNAL_ERROR', message: '创建价格配置失败' });
    }
  };

  /**
   * DELETE /api/pricing/:id - 删除配置
   */
  deleteConfig = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await this.pricingService.deleteConfig(id);
      res.json({ success: true, message: '删除成功' });
    } catch (error: any) {
      logger.error('Delete pricing config failed', { error, id: req.params.id });
      
      if (error.message === 'CONFIG_NOT_FOUND') {
        res.status(404).json({ success: false, error: 'CONFIG_NOT_FOUND', message: '配置不存在' });
        return;
      }
      if (error.message === 'CANNOT_DELETE_DEFAULT_CONFIG') {
        res.status(400).json({ success: false, error: 'CANNOT_DELETE_DEFAULT_CONFIG', message: '不能删除默认配置' });
        return;
      }

      res.status(500).json({ success: false, error: 'INTERNAL_ERROR', message: '删除价格配置失败' });
    }
  };

  /**
   * POST /api/pricing/calculate - 计算订单价格
   */
  calculatePrice = async (req: Request, res: Response): Promise<void> => {
    try {
      const { isUrgent, isNightTime, isWeekend } = req.body;
      const result = await this.pricingService.calculateOrderPrice({ isUrgent, isNightTime, isWeekend });
      res.json({ success: true, data: result });
    } catch (error) {
      logger.error('Calculate price failed', { error });
      res.status(500).json({ success: false, error: 'INTERNAL_ERROR', message: '计算价格失败' });
    }
  };
}
