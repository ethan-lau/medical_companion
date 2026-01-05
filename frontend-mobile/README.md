# 就医陪诊应用 - 移动端

基于 Vue 3 + TypeScript + Vant 4 的移动端 H5 应用。

## 技术栈

- Vue 3
- TypeScript
- Vite
- Vue Router
- Pinia
- Vant 4 (移动端 UI 组件库)
- Axios

## 功能特性

- 微信登录
- 预约管理 (创建、查看、取消)
- 订单管理 (创建、查看、评价)
- 支付功能
- 个人中心

## 开发环境配置

### 代理配置

开发环境已配置 Vite 代理，避免跨域问题：

```typescript
// vite.config.ts
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      secure: false
    }
  }
}
```

所有 `/api` 开头的请求会自动代理到后端服务 `http://localhost:3000`。

### 环境变量

开发环境 (`.env.development`):
```env
VITE_API_BASE_URL=/api
```

生产环境 (`.env.production`):
```env
VITE_API_BASE_URL=https://your-domain.com/api
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动。

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
frontend-mobile/
├── src/
│   ├── api/              # API 接口
│   │   ├── index.ts      # Axios 配置
│   │   ├── auth.ts       # 认证接口
│   │   ├── appointment.ts # 预约接口
│   │   └── order.ts      # 订单接口
│   ├── router/           # 路由配置
│   │   └── index.ts
│   ├── stores/           # Pinia 状态管理
│   │   └── user.ts       # 用户状态
│   ├── types/            # TypeScript 类型定义
│   │   └── index.ts
│   ├── views/            # 页面组件
│   │   ├── Login.vue
│   │   ├── Appointments.vue
│   │   ├── CreateAppointment.vue
│   │   ├── AppointmentDetail.vue
│   │   ├── Orders.vue
│   │   ├── OrderDetail.vue
│   │   ├── Payment.vue
│   │   └── Profile.vue
│   ├── App.vue           # 根组件
│   └── main.ts           # 入口文件
├── .env.development      # 开发环境变量
├── .env.production       # 生产环境变量
└── package.json
```

## 环境变量

### 开发环境 (.env.development)

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 生产环境 (.env.production)

```env
VITE_API_BASE_URL=https://your-domain.com/api
```

## 页面路由

- `/login` - 登录页
- `/appointments` - 预约列表
- `/appointments/create` - 创建预约
- `/appointments/:id` - 预约详情
- `/orders` - 订单列表
- `/orders/:id` - 订单详情
- `/payment/:orderId` - 支付页面
- `/profile` - 个人中心

## API 集成

所有 API 请求通过 Axios 实例统一管理，自动添加认证令牌，统一处理错误。

### 请求拦截器

- 自动添加 Authorization 头
- 统一请求配置

### 响应拦截器

- 统一错误处理
- 401 自动跳转登录
- Toast 提示错误信息

## 状态管理

使用 Pinia 管理全局状态：

- 用户信息
- 认证令牌
- 登录状态

## 移动端适配

- 使用 Vant 4 组件库，完美适配移动端
- 响应式设计
- 触摸手势支持

## 微信集成

### 微信登录

需要在微信公众号后台配置：
1. 设置授权回调域名
2. 获取 AppID 和 AppSecret
3. 配置 JS 接口安全域名

### 微信支付

需要在微信支付商户平台配置：
1. 配置支付目录
2. 获取商户号和密钥
3. 配置支付回调 URL

## 部署

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/medical-companion/mobile;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
    }
}
```

## 开发建议

1. 使用 Chrome DevTools 的移动设备模拟器进行开发
2. 测试不同屏幕尺寸的适配
3. 注意网络请求的加载状态提示
4. 优化图片资源大小

## 许可证

MIT
