# 就医陪诊应用 - PC管理端

基于 Vue 3 + TypeScript + Element Plus 的PC管理后台。

## 技术栈

- Vue 3
- TypeScript
- Vite
- Vue Router
- Pinia
- Element Plus (PC端UI组件库)
- ECharts (数据可视化)
- Axios

## 功能特性

- 管理员登录
- 仪表板 (数据统计、图表展示)
- 预约管理 (列表、分配陪诊员)
- 陪诊员管理 (CRUD操作)
- 订单管理 (列表、查看)

## 开发环境配置

### 代理配置

开发环境已配置 Vite 代理，避免跨域问题：

```typescript
// vite.config.ts
server: {
  port: 5174,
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

### 端口说明

- 移动端前端: `http://localhost:5173`
- PC管理端前端: `http://localhost:5174`
- 后端服务: `http://localhost:3000`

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
frontend-admin/
├── src/
│   ├── api/              # API 接口
│   │   ├── index.ts      # Axios 配置
│   │   ├── auth.ts       # 认证接口
│   │   ├── appointment.ts # 预约接口
│   │   ├── companion.ts  # 陪诊员接口
│   │   └── order.ts      # 订单接口
│   ├── layout/           # 布局组件
│   │   └── MainLayout.vue # 主布局
│   ├── router/           # 路由配置
│   │   └── index.ts
│   ├── stores/           # Pinia 状态管理
│   │   └── admin.ts      # 管理员状态
│   ├── views/            # 页面组件
│   │   ├── Login.vue
│   │   ├── Dashboard.vue
│   │   ├── Appointments.vue
│   │   ├── Companions.vue
│   │   └── Orders.vue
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
- `/dashboard` - 仪表板
- `/appointments` - 预约管理
- `/companions` - 陪诊员管理
- `/orders` - 订单管理

## 默认账号

- 用户名: `admin`
- 密码: `admin123`

## API 集成

所有 API 请求通过 Axios 实例统一管理，自动添加认证令牌，统一处理错误。

### 请求拦截器

- 自动添加 Authorization 头
- 统一请求配置

### 响应拦截器

- 统一错误处理
- 401 自动跳转登录
- Element Plus Message 提示错误信息

## 状态管理

使用 Pinia 管理全局状态：

- 管理员信息
- 认证令牌
- 登录状态

## UI 组件

使用 Element Plus 组件库：

- 表格 (Table)
- 表单 (Form)
- 对话框 (Dialog)
- 消息提示 (Message)
- 卡片 (Card)
- 标签 (Tag)
- 按钮 (Button)
- 等等...

## 数据可视化

使用 ECharts 实现数据可视化：

- 折线图 (预约趋势)
- 饼图 (订单状态分布)

## 部署

### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name admin.your-domain.com;
    root /var/www/medical-companion/admin;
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

1. 使用 Chrome DevTools 进行开发调试
2. 遵循 Vue 3 Composition API 最佳实践
3. 使用 TypeScript 类型检查
4. 注意网络请求的加载状态提示

## 许可证

MIT
