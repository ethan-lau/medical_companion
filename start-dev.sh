#!/bin/bash

# 就医陪诊应用 - 开发环境启动脚本

echo "🏥 就医陪诊应用 - 开发环境启动"
echo "================================"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未安装 Node.js"
    echo "请访问 https://nodejs.org/ 安装 Node.js"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo ""

# 检查 MySQL
if ! command -v mysql &> /dev/null; then
    echo "⚠️  警告: 未检测到 MySQL"
    echo "请确保 MySQL 服务正在运行"
fi

echo ""
echo "📦 安装依赖..."
echo ""

# 安装后端依赖
if [ ! -d "backend/node_modules" ]; then
    echo "安装后端依赖..."
    cd backend && npm install && cd ..
fi

# 安装移动端依赖
if [ ! -d "frontend-mobile/node_modules" ]; then
    echo "安装移动端依赖..."
    cd frontend-mobile && npm install && cd ..
fi

# 安装管理端依赖
if [ ! -d "frontend-admin/node_modules" ]; then
    echo "安装管理端依赖..."
    cd frontend-admin && npm install && cd ..
fi

echo ""
echo "✅ 依赖安装完成"
echo ""

# 检查数据库是否初始化
if [ ! -f "backend/.db-initialized" ]; then
    echo "🗄️  初始化数据库..."
    cd backend
    npm run db:init
    npm run db:seed
    touch .db-initialized
    cd ..
    echo "✅ 数据库初始化完成"
    echo ""
fi

echo "🚀 启动服务..."
echo ""
echo "后端服务: http://localhost:3000 (固定端口)"
echo "移动端前端: http://localhost:5173 (固定端口)"
echo "PC管理端前端: http://localhost:5174 (固定端口)"
echo ""
echo "⚠️  注意: 端口已设置为固定模式，如果端口被占用将无法启动"
echo ""
echo "默认管理员账号: admin / admin123"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 使用 trap 捕获退出信号，清理后台进程
trap 'kill $(jobs -p) 2>/dev/null' EXIT

# 启动后端服务
cd backend && npm run dev &
BACKEND_PID=$!

# 等待后端启动
sleep 3

# 启动移动端前端
cd frontend-mobile && npm run dev &
MOBILE_PID=$!

# 启动管理端前端
cd frontend-admin && npm run dev &
ADMIN_PID=$!

# 等待所有后台进程
wait
