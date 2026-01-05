import { AppDataSource } from '../config/database';
import { PricingConfig } from '../models/PricingConfig';
import logger from '../config/logger';

export class PricingService {
  private pricingRepository = AppDataSource.getRepository(PricingConfig);

  // 默认价格配置
  private defaultConfigs = [
    { key: 'base_price', name: '基础服务费', value: 200, description: '每单基础陪诊服务费用', sortOrder: 1 },
    { key: 'urgent_fee', name: '加急费用', value: 50, description: '24小时内预约的加急费用', sortOrder: 2 },
    { key: 'night_fee', name: '夜间服务费', value: 30, description: '18:00-08:00时段的额外费用', sortOrder: 3 },
    { key: 'weekend_fee', name: '周末服务费', value: 20, description: '周末及节假日的额外费用', sortOrder: 4 },
  ];

  /**
   * 初始化默认价格配置
   */
  async initDefaultConfigs(): Promise<void> {
    try {
      for (const config of this.defaultConfigs) {
        const existing = await this.pricingRepository.findOne({ where: { key: config.key } });
        if (!existing) {
          await this.pricingRepository.save(this.pricingRepository.create({ ...config, enabled: true }));
          logger.info('Created default pricing config', { key: config.key });
        }
      }
    } catch (error) {
      logger.error('Failed to init default pricing configs', { error });
    }
  }

  /**
   * 获取所有价格配置
   */
  async getAllConfigs(): Promise<PricingConfig[]> {
    return this.pricingRepository.find({ order: { sortOrder: 'ASC' } });
  }

  /**
   * 根据key获取配置
   */
  async getConfigByKey(key: string): Promise<PricingConfig | null> {
    return this.pricingRepository.findOne({ where: { key } });
  }

  /**
   * 获取配置值
   */
  async getConfigValue(key: string): Promise<number> {
    const config = await this.getConfigByKey(key);
    return config?.enabled ? Number(config.value) : 0;
  }

  /**
   * 更新价格配置
   */
  async updateConfig(id: string, data: Partial<PricingConfig>): Promise<PricingConfig> {
    const config = await this.pricingRepository.findOne({ where: { id } });
    if (!config) {
      throw new Error('CONFIG_NOT_FOUND');
    }

    Object.assign(config, data);
    await this.pricingRepository.save(config);
    logger.info('Pricing config updated', { id, key: config.key });
    return config;
  }

  /**
   * 创建新配置
   */
  async createConfig(data: Partial<PricingConfig>): Promise<PricingConfig> {
    const existing = await this.pricingRepository.findOne({ where: { key: data.key } });
    if (existing) {
      throw new Error('CONFIG_KEY_EXISTS');
    }

    const config = this.pricingRepository.create({ ...data, enabled: true });
    await this.pricingRepository.save(config);
    logger.info('Pricing config created', { key: data.key });
    return config;
  }

  /**
   * 删除配置
   */
  async deleteConfig(id: string): Promise<void> {
    const config = await this.pricingRepository.findOne({ where: { id } });
    if (!config) {
      throw new Error('CONFIG_NOT_FOUND');
    }

    // 不允许删除默认配置
    if (this.defaultConfigs.some(c => c.key === config.key)) {
      throw new Error('CANNOT_DELETE_DEFAULT_CONFIG');
    }

    await this.pricingRepository.remove(config);
    logger.info('Pricing config deleted', { id, key: config.key });
  }

  /**
   * 计算订单总价
   */
  async calculateOrderPrice(options: {
    isUrgent?: boolean;
    isNightTime?: boolean;
    isWeekend?: boolean;
  }): Promise<{ total: number; breakdown: { name: string; amount: number }[] }> {
    const breakdown: { name: string; amount: number }[] = [];
    
    // 基础价格
    const basePrice = await this.getConfigValue('base_price');
    breakdown.push({ name: '基础服务费', amount: basePrice });

    // 加急费用
    if (options.isUrgent) {
      const urgentFee = await this.getConfigValue('urgent_fee');
      if (urgentFee > 0) {
        breakdown.push({ name: '加急费用', amount: urgentFee });
      }
    }

    // 夜间服务费
    if (options.isNightTime) {
      const nightFee = await this.getConfigValue('night_fee');
      if (nightFee > 0) {
        breakdown.push({ name: '夜间服务费', amount: nightFee });
      }
    }

    // 周末服务费
    if (options.isWeekend) {
      const weekendFee = await this.getConfigValue('weekend_fee');
      if (weekendFee > 0) {
        breakdown.push({ name: '周末服务费', amount: weekendFee });
      }
    }

    const total = breakdown.reduce((sum, item) => sum + item.amount, 0);
    return { total, breakdown };
  }
}
