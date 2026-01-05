# 就医陪诊应用 - 后端服务

## 项目概述

这是一个基于 TypeScript + Node.js + Express 的就医陪诊应用后端服务，提供用户认证、预约管理、订单管理、陪诊员管理等核心功能。

## 技术栈

- **运行时**: Node.js 18+
- **语言**: TypeScript
- **框架**: Express.js
- **数据库**: MySQL 8.0+
- **ORM**: TypeORM
- **认证**: JWT + 微信 OAuth 2.0
- **日志**: Winston
- **测试**: Jest + fast-check

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env` 并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下关键参数：

```env
# 服务器配置
NODE_ENV=development
PORT=3000

# 数据库配置
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=medical_companion

# JWT 配置
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# 微信公众号配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
```

### 3. 初始化数据库

```bash
# 创建数据库并初始化表结构
npm run db:init

# 创建默认管理员账号 (admin/admin123)
npm run db:seed
```

### 4. 启动开发服务器

```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动。

### 5. 构建生产版本

```bash
npm run build
npm start
```

## 项目结构

```
backend/
├── src/
│   ├── config/          # 配置文件
│   │   ├── database.ts  # 数据库配置
│   │   ├── env.ts       # 环境变量配置
│   │   └── logger.ts    # 日志配置
│   ├── controllers/     # 控制器层
│   │   ├── AuthController.ts
│   │   ├── UserController.ts
│   │   ├── CompanionController.ts
│   │   ├── AppointmentController.ts
│   │   └── OrderController.ts
│   ├── middleware/      # 中间件
│   │   └── auth.ts      # 认证中间件
│   ├── models/          # 数据模型
│   │   ├── User.ts
│   │   ├── Admin.ts
│   │   ├── Companion.ts
│   │   ├── Appointment.ts
│   │   ├── Order.ts
│   │   ├── Payment.ts
│   │   ├── Notification.ts
│   │   └── AuditLog.ts
│   ├── routes/          # 路由定义
│   │   ├── index.ts
│   │   ├── auth.ts
│   │   ├── user.ts
│   │   ├── companion.ts
│   │   ├── appointment.ts
│   │   └── order.ts
│   ├── services/        # 业务逻辑层
│   │   ├── AuthService.ts
│   │   ├── WeChatAuthService.ts
│   │   ├── UserService.ts
│   │   ├── CompanionService.ts
│   │   ├── AppointmentService.ts
│   │   ├── OrderService.ts
│   │   └── AuditLogService.ts
│   ├── utils/           # 工具函数
│   │   ├── jwt.ts       # JWT 工具
│   │   └── encryption.ts # 加密工具
│   ├── scripts/         # 脚本
│   │   ├── init-db.ts   # 数据库初始化
│   │   └── seed-data.ts # 种子数据
│   ├── app.ts           # Express 应用配置
│   └── server.ts        # 服务器入口
├── dist/                # 编译输出目录
├── logs/                # 日志文件目录
├── .env                 # 环境变量配置
├── .env.example         # 环境变量示例
├── package.json
├── tsconfig.json
└── jest.config.js
```

## API 文档

详细的 API 文档请参考 [API.md](./API.md)。

### 主要 API 端点

#### 认证相关
- `POST /api/auth/wechat` - 微信登录
- `POST /api/auth/admin/login` - 管理员登录
- `POST /api/auth/refresh` - 刷新令牌
- `POST /api/auth/test-account` - 创建测试账号

#### 用户管理
- `GET /api/users/:id` - 获取用户信息
- `PUT /api/users/:id` - 更新用户信息
- `DELETE /api/users/:id` - 删除用户账号

#### 陪诊员管理
- `POST /api/companions` - 创建陪诊员
- `GET /api/companions` - 获取陪诊员列表
- `GET /api/companions/:id` - 获取陪诊员详情
- `PUT /api/companions/:id` - 更新陪诊员信息
- `DELETE /api/companions/:id` - 删除陪诊员

#### 预约管理
- `POST /api/appointments` - 创建预约
- `GET /api/appointments` - 获取预约列表
- `GET /api/appointments/:id` - 获取预约详情
- `PUT /api/appointments/:id/cancel` - 取消预约
- `POST /api/appointments/:id/assign` - 分配陪诊员（管理员）

#### 订单管理
- `POST /api/orders` - 创建订单
- `GET /api/orders` - 获取订单列表
- `GET /api/orders/:id` - 获取订单详情
- `PUT /api/orders/:id/status` - 更新订单状态
- `POST /api/orders/:id/rate` - 订单评价

## 测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 运行特定测试文件
npm test -- jwt.test.ts
```

## 数据库管理

### 重置数据库

```bash
npm run db:init
```

### 创建管理员账号

```bash
npm run db:seed
```

默认管理员账号：
- 用户名: `admin`
- 密码: `admin123`

## 日志

日志文件存储在 `logs/` 目录：
- `combined.log` - 所有日志
- `error.log` - 错误日志

日志级别：
- `development`: debug
- `production`: info

## 安全特性

1. **JWT 认证**: 使用 JWT 令牌进行用户认证
2. **密码加密**: 使用 bcrypt 加密存储密码
3. **敏感数据加密**: 使用 AES-256-CBC 加密敏感字段
4. **访问控制**: 基于角色的访问控制（用户/管理员）
5. **审计日志**: 记录所有敏感操作
6. **数据隔离**: 测试账号数据隔离

## 开发指南

### 添加新的 API 端点

1. 在 `models/` 中定义数据模型
2. 在 `services/` 中实现业务逻辑
3. 在 `controllers/` 中实现控制器
4. 在 `routes/` 中定义路由
5. 在 `routes/index.ts` 中挂载路由
6. 编写单元测试

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 所有函数添加类型注解
- 使用 async/await 处理异步操作
- 错误处理使用 try-catch

## 部署

### 使用 PM2 部署

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start dist/server.js --name medical-companion

# 查看日志
pm2 logs medical-companion

# 重启应用
pm2 restart medical-companion

# 停止应用
pm2 stop medical-companion
```

### 使用 Docker 部署

```bash
# 构建镜像
docker build -t medical-companion-backend .

# 运行容器
docker run -d -p 3000:3000 --name medical-companion medical-companion-backend
```

## 故障排查

### 数据库连接失败

1. 检查 MySQL 服务是否运行
2. 验证 `.env` 中的数据库配置
3. 确认数据库用户权限

### JWT 令牌验证失败

1. 检查 `JWT_SECRET` 配置
2. 确认令牌未过期
3. 验证请求头格式: `Authorization: Bearer <token>`

### 微信登录失败

1. 验证 `WECHAT_APP_ID` 和 `WECHAT_APP_SECRET`
2. 检查微信公众号配置
3. 确认回调 URL 配置正确

## 许可证

MIT

## 联系方式

如有问题，请联系开发团队。
