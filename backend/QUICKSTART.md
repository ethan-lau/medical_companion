# 快速开始指南

5分钟快速启动就医陪诊应用后端服务。

## 前置要求

- Node.js 18+
- MySQL 8.0+
- npm 9+

## 快速启动步骤

### 1. 安装依赖 (1分钟)

```bash
cd backend
npm install
```

### 2. 配置环境变量 (1分钟)

```bash
cp .env.example .env
```

编辑 `.env` 文件,修改以下配置:

```env
# 数据库配置 - 修改为你的数据库密码
DB_PASSWORD=your_mysql_password

# JWT密钥 - 生成一个随机字符串
JWT_SECRET=your_random_secret_key_here

# 微信配置 - 暂时可以使用测试值
WECHAT_APP_ID=test_app_id
WECHAT_APP_SECRET=test_app_secret
```

### 3. 初始化数据库 (1分钟)

```bash
# 创建数据库和表结构
npm run db:init

# 创建默认管理员账号
npm run db:seed
```

### 4. 启动服务 (1分钟)

```bash
npm run dev
```

服务将在 `http://localhost:3000` 启动。

### 5. 测试 API (1分钟)

```bash
# 健康检查
curl http://localhost:3000/health

# 管理员登录
curl -X POST http://localhost:3000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## 默认账号

- **管理员账号**: 
  - 用户名: `admin`
  - 密码: `admin123`

## 常用命令

```bash
# 开发模式 (热重载)
npm run dev

# 构建生产版本
npm run build

# 启动生产服务
npm start

# 运行测试
npm test

# 重置数据库
npm run db:init
npm run db:seed
```

## 目录结构

```
backend/
├── src/
│   ├── controllers/    # API控制器
│   ├── services/       # 业务逻辑
│   ├── models/         # 数据模型
│   ├── routes/         # 路由定义
│   ├── middleware/     # 中间件
│   ├── config/         # 配置文件
│   └── utils/          # 工具函数
├── logs/               # 日志文件
├── .env                # 环境变量
└── package.json        # 依赖配置
```

## API 端点

### 认证
- `POST /api/auth/admin/login` - 管理员登录
- `POST /api/auth/wechat` - 微信登录
- `POST /api/auth/refresh` - 刷新令牌

### 用户
- `GET /api/users/:id` - 获取用户信息
- `PUT /api/users/:id` - 更新用户信息

### 陪诊员
- `POST /api/companions` - 创建陪诊员
- `GET /api/companions` - 获取陪诊员列表
- `GET /api/companions/:id` - 获取陪诊员详情

### 预约
- `POST /api/appointments` - 创建预约
- `GET /api/appointments` - 获取预约列表
- `POST /api/appointments/:id/assign` - 分配陪诊员

### 订单
- `POST /api/orders` - 创建订单
- `GET /api/orders` - 获取订单列表
- `POST /api/orders/:id/rate` - 订单评价

## 完整 API 文档

查看 [API.md](./API.md) 获取完整的 API 文档。

## 使用 Docker 快速启动

如果你安装了 Docker:

```bash
# 启动所有服务 (包括 MySQL)
docker-compose up -d

# 初始化数据库
docker-compose exec backend npm run db:init
docker-compose exec backend npm run db:seed

# 查看日志
docker-compose logs -f backend
```

## 故障排查

### 数据库连接失败

1. 确认 MySQL 服务正在运行:
```bash
# macOS
brew services list | grep mysql

# Linux
sudo systemctl status mysql
```

2. 检查 `.env` 中的数据库配置是否正确

3. 测试数据库连接:
```bash
mysql -h 127.0.0.1 -u root -p
```

### 端口被占用

如果 3000 端口被占用,修改 `.env` 中的 `PORT` 配置:

```env
PORT=3001
```

### 编译错误

清理并重新安装依赖:

```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

## 下一步

1. 阅读 [API.md](./API.md) 了解所有 API 端点
2. 阅读 [README.md](./README.md) 了解项目架构
3. 阅读 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解生产部署

## 开发建议

1. 使用 Postman 或类似工具测试 API
2. 查看 `logs/combined.log` 了解应用日志
3. 使用 `npm test` 运行测试确保代码质量
4. 修改代码后会自动重启 (开发模式)

## 获取帮助

- 查看日志: `tail -f logs/combined.log`
- 查看错误: `tail -f logs/error.log`
- 运行测试: `npm test`
- 检查健康: `curl http://localhost:3000/health`

祝你开发愉快! 🚀
