import { Router } from 'express';
import { PricingController } from '../controllers/PricingController';
import { authenticate } from '../middleware/auth';

const router = Router();
const pricingController = new PricingController();

// 所有路由都需要认证
router.use(authenticate);

// 获取所有价格配置
router.get('/', pricingController.getAllConfigs);

// 计算订单价格
router.post('/calculate', pricingController.calculatePrice);

// 根据key获取配置
router.get('/:key', pricingController.getConfigByKey);

// 创建新配置
router.post('/', pricingController.createConfig);

// 更新配置
router.put('/:id', pricingController.updateConfig);

// 删除配置
router.delete('/:id', pricingController.deleteConfig);

export default router;
