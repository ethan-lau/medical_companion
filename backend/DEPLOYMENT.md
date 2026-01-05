# 部署指南

本文档提供就医陪诊应用后端服务的详细部署说明。

## 目录

- [环境要求](#环境要求)
- [部署方式](#部署方式)
  - [Docker 部署](#docker-部署)
  - [PM2 部署](#pm2-部署)
  - [手动部署](#手动部署)
- [数据库配置](#数据库配置)
- [Nginx 配置](#nginx-配置)
- [SSL 证书](#ssl-证书)
- [环境变量](#环境变量)
- [监控和日志](#监控和日志)
- [备份策略](#备份策略)
- [故障排查](#故障排查)

## 环境要求

### 硬件要求
- CPU: 2核心以上
- 内存: 4GB以上
- 磁盘: 20GB以上可用空间

### 软件要求
- 操作系统: Ubuntu 20.04+ / CentOS 8+ / macOS
- Node.js: 18.x 或更高版本
- MySQL: 8.0 或更高版本
- Nginx: 1.18+ (可选,用于反向代理)
- Docker: 20.10+ (如果使用Docker部署)

## 部署方式

### Docker 部署

Docker 部署是推荐的生产环境部署方式,提供了最佳的隔离性和可移植性。

#### 1. 安装 Docker 和 Docker Compose

```bash
# Ubuntu
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo apt-get install docker-compose-plugin

# macOS
brew install docker docker-compose
```

#### 2. 配置环境变量

```bash
cd backend
cp .env.example .env
# 编辑 .env 文件,配置必要的环境变量
```

#### 3. 启动服务

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f backend
```

#### 4. 初始化数据库

```bash
# 进入容器
docker-compose exec backend sh

# 运行初始化脚本
npm run db:init
npm run db:seed

# 退出容器
exit
```

#### 5. 验证部署

```bash
curl http://localhost:3000/health
```

#### Docker 常用命令

```bash
# 停止服务
docker-compose stop

# 重启服务
docker-compose restart backend

# 查看日志
docker-compose logs -f backend

# 进入容器
docker-compose exec backend sh

# 删除所有容器和数据
docker-compose down -v
```

### PM2 部署

PM2 是 Node.js 应用的进程管理器,适合直接在服务器上部署。

#### 1. 安装 Node.js 和 PM2

```bash
# 安装 Node.js (使用 nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# 安装 PM2
npm install -g pm2
```

#### 2. 安装 MySQL

```bash
# Ubuntu
sudo apt-get update
sudo apt-get install mysql-server

# 启动 MySQL
sudo systemctl start mysql
sudo systemctl enable mysql

# 安全配置
sudo mysql_secure_installation
```

#### 3. 克隆代码并安装依赖

```bash
cd /var/www
git clone <repository-url> medical-companion
cd medical-companion/backend
npm install
```

#### 4. 配置环境变量

```bash
cp .env.example .env
nano .env
# 配置数据库连接和其他环境变量
```

#### 5. 初始化数据库

```bash
npm run db:init
npm run db:seed
```

#### 6. 构建应用

```bash
npm run build
```

#### 7. 使用 PM2 启动

```bash
# 启动应用
pm2 start ecosystem.config.js

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup
# 按照提示执行命令
```

#### PM2 常用命令

```bash
# 查看应用状态
pm2 status

# 查看日志
pm2 logs medical-companion-backend

# 重启应用
pm2 restart medical-companion-backend

# 停止应用
pm2 stop medical-companion-backend

# 删除应用
pm2 delete medical-companion-backend

# 监控
pm2 monit
```

### 手动部署

适合开发环境或简单的生产环境。

#### 1. 安装依赖

```bash
cd backend
npm install
```

#### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件
```

#### 3. 初始化数据库

```bash
npm run db:init
npm run db:seed
```

#### 4. 启动应用

```bash
# 开发模式
npm run dev

# 生产模式
npm run build
npm start
```

## 数据库配置

### 创建数据库和用户

```sql
-- 登录 MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE medical_companion CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'medical_user'@'localhost' IDENTIFIED BY 'strong_password';

-- 授权
GRANT ALL PRIVILEGES ON medical_companion.* TO 'medical_user'@'localhost';
FLUSH PRIVILEGES;

-- 退出
EXIT;
```

### 数据库优化配置

编辑 MySQL 配置文件 `/etc/mysql/mysql.conf.d/mysqld.cnf`:

```ini
[mysqld]
# 连接数
max_connections = 200

# 缓冲池大小 (设置为可用内存的 70-80%)
innodb_buffer_pool_size = 2G

# 日志文件大小
innodb_log_file_size = 256M

# 字符集
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow-query.log
long_query_time = 2
```

重启 MySQL:
```bash
sudo systemctl restart mysql
```

## Nginx 配置

### 安装 Nginx

```bash
# Ubuntu
sudo apt-get update
sudo apt-get install nginx

# 启动 Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 配置反向代理

创建配置文件 `/etc/nginx/sites-available/medical-companion`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # 日志
    access_log /var/log/nginx/medical-companion-access.log;
    error_log /var/log/nginx/medical-companion-error.log;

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
        proxy_cache_bypass $http_upgrade;
    }

    # 健康检查
    location /health {
        proxy_pass http://localhost:3000;
        access_log off;
    }
}
```

启用配置:
```bash
sudo ln -s /etc/nginx/sites-available/medical-companion /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## SSL 证书

### 使用 Let's Encrypt

```bash
# 安装 Certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

### 手动配置证书

如果使用其他证书提供商:

1. 将证书文件上传到服务器
2. 更新 Nginx 配置中的证书路径
3. 重启 Nginx

## 环境变量

### 必需的环境变量

```env
# 服务器配置
NODE_ENV=production
PORT=3000

# 数据库配置
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USERNAME=medical_user
DB_PASSWORD=strong_password
DB_DATABASE=medical_companion

# JWT 配置
JWT_SECRET=your-very-long-and-random-secret-key
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# 微信公众号配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
```

### 生成安全的密钥

```bash
# 生成 JWT 密钥
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 监控和日志

### 日志管理

应用日志位置:
- 应用日志: `backend/logs/combined.log`
- 错误日志: `backend/logs/error.log`
- PM2 日志: `~/.pm2/logs/`

配置日志轮转 `/etc/logrotate.d/medical-companion`:

```
/var/www/medical-companion/backend/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 监控工具

#### PM2 监控

```bash
# 实时监控
pm2 monit

# Web 监控面板
pm2 plus
```

#### 系统监控

```bash
# 安装 htop
sudo apt-get install htop

# 监控系统资源
htop
```

## 备份策略

### 数据库备份

创建备份脚本 `/var/scripts/backup-db.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/var/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="medical_companion"
DB_USER="medical_user"
DB_PASS="strong_password"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份数据库
mysqldump -u$DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/${DB_NAME}_${DATE}.sql.gz

# 删除 7 天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: ${DB_NAME}_${DATE}.sql.gz"
```

设置定时任务:
```bash
chmod +x /var/scripts/backup-db.sh

# 添加到 crontab (每天凌晨 2 点备份)
crontab -e
0 2 * * * /var/scripts/backup-db.sh >> /var/log/backup.log 2>&1
```

### 恢复数据库

```bash
# 解压备份文件
gunzip medical_companion_20260104_020000.sql.gz

# 恢复数据库
mysql -u medical_user -p medical_companion < medical_companion_20260104_020000.sql
```

## 故障排查

### 应用无法启动

1. 检查日志:
```bash
pm2 logs medical-companion-backend --lines 100
```

2. 检查端口占用:
```bash
sudo lsof -i :3000
```

3. 检查环境变量:
```bash
pm2 env 0
```

### 数据库连接失败

1. 检查 MySQL 状态:
```bash
sudo systemctl status mysql
```

2. 测试连接:
```bash
mysql -h 127.0.0.1 -u medical_user -p medical_companion
```

3. 检查防火墙:
```bash
sudo ufw status
```

### 性能问题

1. 检查系统资源:
```bash
htop
df -h
```

2. 检查慢查询:
```bash
sudo tail -f /var/log/mysql/slow-query.log
```

3. 分析应用性能:
```bash
pm2 monit
```

### Nginx 502 错误

1. 检查后端服务状态:
```bash
pm2 status
curl http://localhost:3000/health
```

2. 检查 Nginx 错误日志:
```bash
sudo tail -f /var/log/nginx/error.log
```

3. 检查 Nginx 配置:
```bash
sudo nginx -t
```

## 安全建议

1. **定期更新系统和依赖**
```bash
sudo apt-get update && sudo apt-get upgrade
npm audit fix
```

2. **配置防火墙**
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

3. **限制 SSH 访问**
- 使用密钥认证
- 禁用 root 登录
- 更改默认端口

4. **定期备份**
- 数据库每日备份
- 代码版本控制
- 配置文件备份

5. **监控和告警**
- 设置资源使用告警
- 监控错误日志
- 配置健康检查

## 更新部署

### 使用 PM2

```bash
cd /var/www/medical-companion/backend
git pull
npm install
npm run build
pm2 restart medical-companion-backend
```

### 使用 Docker

```bash
cd /var/www/medical-companion/backend
git pull
docker-compose build backend
docker-compose up -d backend
```

## 性能优化

1. **启用 Gzip 压缩** (Nginx)
2. **配置缓存策略**
3. **数据库索引优化**
4. **使用 Redis 缓存** (可选)
5. **CDN 加速静态资源** (可选)

## 联系支持

如遇到部署问题,请联系技术支持团队。
