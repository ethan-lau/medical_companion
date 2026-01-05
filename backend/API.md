# 就医陪诊应用 API 文档

## 概述

本系统是一个就医陪诊服务平台,提供用户预约、陪诊员管理、订单处理等功能。

## 技术栈

- **后端**: TypeScript + Node.js + Express
- **数据库**: MySQL + TypeORM
- **认证**: JWT + 微信OAuth2.0
- **测试**: Jest + fast-check (属性测试)

## API 端点

### 认证服务 (`/api/auth`)

- `POST /api/auth/wechat` - 微信OAuth登录
- `POST /api/auth/admin/login` - 管理员登录
- `POST /api/auth/refresh` - 刷新令牌
- `POST /api/auth/test-account` - 测试账号登录

### 用户服务 (`/api/users`)

- `GET /api/users/:id` - 获取用户信息
- `PUT /api/users/:id` - 更新用户信息
- `DELETE /api/users/:id` - 注销用户账号

### 陪诊员服务 (`/api/companions`)

- `POST /api/companions` - 创建陪诊员 (管理员)
- `GET /api/companions` - 获取陪诊员列表
- `GET /api/companions/:id` - 获取陪诊员详情
- `PUT /api/companions/:id` - 更新陪诊员信息 (管理员)
- `DELETE /api/companions/:id` - 删除陪诊员 (管理员)

### 预约服务 (`/api/appointments`)

- `POST /api/appointments` - 创建预约
- `GET /api/appointments` - 获取预约列表
- `GET /api/appointments/:id` - 获取预约详情
- `PUT /api/appointments/:id/cancel` - 取消预约
- `POST /api/appointments/:id/assign` - 分配陪诊员 (管理员)

### 订单服务 (`/api/orders`)

- `POST /api/orders` - 创建订单
- `GET /api/orders` - 获取订单列表
- `GET /api/orders/:id` - 获取订单详情
- `PUT /api/orders/:id/status` - 更新订单状态 (管理员)
- `POST /api/orders/:id/rate` - 订单评价

## 数据模型

### User (用户)
- id, openid, unionid, nickname, avatar, phone
- isTestAccount (测试账号标识)

### Admin (管理员)
- id, username, passwordHash, role, name

### Companion (陪诊员)
- id, name, phone, idCard, gender, age
- experience, certifications, status, rating

### Appointment (预约)
- id, userId, companionId
- hospitalName, hospitalAddress, department
- appointmentTime, patientName, patientPhone
- status (pending/assigned/in_progress/completed/cancelled)

### Order (订单)
- id, appointmentId, userId, companionId
- amount, status, rating, comment

### Payment (支付)
- id, orderId, amount, method, status
- transactionId

### Notification (通知)
- id, userId, type, title, content
- status, sentAt

### AuditLog (审计日志)
- id, userId, action, resourceType, resourceId
- details, ipAddress

## 认证机制

所有API端点(除认证端点外)都需要JWT令牌认证:

```
Authorization: Bearer <token>
```

### 权限级别

- **用户**: 只能访问自己的数据
- **管理员**: 可以访问所有数据和管理功能

## 环境变量

```env
# 数据库配置
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=medical_companion

# JWT配置
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# 微信配置
WECHAT_APP_ID=your_app_id
WECHAT_APP_SECRET=your_app_secret

# 加密配置
ENCRYPTION_KEY=your_32_char_encryption_key
```

## 启动项目

```bash
# 安装依赖
npm install

# 初始化数据库
npm run init-db

# 开发模式
npm run dev

# 生产构建
npm run build
npm start

# 运行测试
npm test
```

## 状态码

- `200` - 成功
- `201` - 创建成功
- `400` - 请求参数错误
- `401` - 未认证
- `403` - 无权限
- `404` - 资源不存在
- `500` - 服务器错误

## 响应格式

成功响应:
```json
{
  "success": true,
  "data": { ... }
}
```

错误响应:
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "错误描述"
}
```
