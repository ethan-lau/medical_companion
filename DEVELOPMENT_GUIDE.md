# 开发环境配置指南

## 端口分配

所有服务端口已设置为固定模式：

| 服务 | 端口 | 配置文件 | 说明 |
|------|------|----------|------|
| 后端服务 | 3000 | `backend/.env` | Express API 服务 (PORT=3000) |
| 移动端前端 | 5173 | `frontend-mobile/vite.config.ts` | Vue 3 + Vant 4 (strictPort: true) |
| PC管理端前端 | 5174 | `frontend-admin/vite.config.ts` | Vue 3 + Element Plus (strictPort: true) |

**注意**: 
- 前端使用 `strictPort: true` 配置，如果端口被占用将直接报错，不会尝试其他端口
- 如果端口被占用，请先关闭占用端口的进程，或修改配置文件中的端口号
- 这样可以确保每次启动时端口都是一致的，避免混淆

## 跨域问题解决方案

### 开发环境 - Vite 代理

两个前端项目都已配置 Vite 开发服务器代理，自动转发 API 请求到后端，避免跨域问题。

#### 移动端前端 (frontend-mobile)

**vite.config.ts:**
```typescript
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    strictPort: true, // 端口被占用时报错，不尝试其他端口
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
```

**工作原理:**
- 前端请求: `http://localhost:5173/api/auth/login`
- Vite 代理转发到: `http://localhost:3000/api/auth/login`
- 浏览器认为是同源请求，无跨域问题

#### PC管理端前端 (frontend-admin)

**vite.config.ts:**
```typescript
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5174,
    strictPort: true, // 端口被占用时报错，不尝试其他端口
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
```

### 生产环境 - Nginx 反向代理

生产环境使用 Nginx 统一处理前端和后端请求。

**nginx.conf 示例:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 移动端前端
    location /mobile {
        root /var/www/medical-companion;
        try_files $uri $uri/ /mobile/index.html;
    }

    # PC管理端前端
    location /admin {
        root /var/www/medical-companion;
        try_files $uri $uri/ /admin/index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 环境变量配置

### 移动端前端

**.env.development:**
```env
VITE_API_BASE_URL=/api
```

**.env.production:**
```env
VITE_API_BASE_URL=https://your-domain.com/api
```

### PC管理端前端

**.env.development:**
```env
VITE_API_BASE_URL=/api
```

**.env.production:**
```env
VITE_API_BASE_URL=https://your-domain.com/api
```

## 启动顺序

### 1. 启动后端服务

```bash
cd backend
npm install
npm run db:init
npm run db:seed
npm run dev
```

后端服务将在 `http://localhost:3000` 启动。

### 2. 启动移动端前端

```bash
cd frontend-mobile
npm install
npm run dev
```

移动端将在 `http://localhost:5173` 启动。

### 3. 启动PC管理端前端

```bash
cd frontend-admin
npm install
npm run dev
```

管理端将在 `http://localhost:5174` 启动。

## 访问地址

### 开发环境

- **移动端**: http://localhost:5173
- **PC管理端**: http://localhost:5174
- **后端API**: http://localhost:3000/api

### 测试账号

**移动端 (微信登录):**
- 开发环境使用模拟登录

**PC管理端:**
- 用户名: `admin`
- 密码: `admin123`

## 常见问题

### 1. 跨域错误

**问题:** 浏览器控制台显示 CORS 错误

**解决方案:**
- 确保后端服务已启动 (端口 3000)
- 确认 Vite 代理配置正确
- 检查 `.env.development` 文件中的 API 地址为 `/api`

### 2. 代理不生效

**问题:** 请求没有被代理转发

**解决方案:**
- 重启 Vite 开发服务器
- 清除浏览器缓存
- 检查 `vite.config.ts` 配置

### 3. 端口被占用

**问题:** 端口已被其他程序占用

**解决方案:**
```bash
# 查看端口占用
lsof -i :3000
lsof -i :5173
lsof -i :5174

# 杀死进程
kill -9 <PID>
```

或修改 `vite.config.ts` 中的端口号。

### 4. API 请求 404

**问题:** API 请求返回 404

**解决方案:**
- 确认后端服务正常运行
- 检查 API 路径是否正确
- 查看后端日志确认请求是否到达

## 调试技巧

### 1. 查看代理日志

Vite 会在控制台显示代理请求：

```
[vite] http proxy: /api/auth/login -> http://localhost:3000/api/auth/login
```

### 2. 使用浏览器开发工具

- Network 标签查看请求详情
- Console 标签查看错误信息
- Application 标签查看 localStorage

### 3. 后端日志

后端使用 Winston 记录日志：

```bash
# 查看实时日志
tail -f backend/logs/combined.log

# 查看错误日志
tail -f backend/logs/error.log
```

## 性能优化

### 开发环境

1. **启用 HMR (热模块替换)**
   - Vite 默认启用，修改代码自动刷新

2. **减少不必要的请求**
   - 使用 Pinia 缓存数据
   - 避免重复请求

3. **使用 Vue DevTools**
   - 安装浏览器扩展
   - 调试组件和状态

### 生产环境

1. **代码分割**
   - Vite 自动进行代码分割
   - 路由懒加载

2. **资源压缩**
   - Vite 自动压缩 JS/CSS
   - 图片优化

3. **CDN 加速**
   - 静态资源使用 CDN
   - 减少服务器负载

## 安全建议

### 开发环境

1. **不要提交敏感信息**
   - `.env` 文件添加到 `.gitignore`
   - 使用环境变量管理密钥

2. **使用 HTTPS (可选)**
   - 本地开发可以配置 HTTPS
   - 测试微信相关功能时需要

### 生产环境

1. **启用 HTTPS**
   - 使用 Let's Encrypt 免费证书
   - 配置 SSL/TLS

2. **设置安全头**
   - Nginx 配置安全响应头
   - 防止 XSS、CSRF 攻击

3. **限制访问**
   - 管理端限制 IP 访问
   - 使用防火墙规则

## 总结

通过 Vite 代理配置，开发环境完全避免了跨域问题，提供了流畅的开发体验。生产环境使用 Nginx 反向代理，统一管理前后端请求。

**关键配置:**
- ✅ Vite 代理配置
- ✅ 环境变量分离
- ✅ 端口分配清晰
- ✅ 统一的 API 路径

**开发流程:**
1. 启动后端服务 (3000)
2. 启动前端服务 (5173/5174)
3. 访问前端地址开始开发
4. 所有 API 请求自动代理到后端

祝开发愉快！🚀
