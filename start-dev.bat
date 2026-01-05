@echo off
chcp 65001 >nul
echo 🏥 就医陪诊应用 - 开发环境启动
echo ================================
echo.

REM 检查 Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未安装 Node.js
    echo 请访问 https://nodejs.org/ 安装 Node.js
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
echo.

echo 📦 检查依赖...
echo.

REM 安装后端依赖
if not exist "backend\node_modules" (
    echo 安装后端依赖...
    cd backend
    call npm install
    cd ..
)

REM 安装移动端依赖
if not exist "frontend-mobile\node_modules" (
    echo 安装移动端依赖...
    cd frontend-mobile
    call npm install
    cd ..
)

REM 安装管理端依赖
if not exist "frontend-admin\node_modules" (
    echo 安装管理端依赖...
    cd frontend-admin
    call npm install
    cd ..
)

echo.
echo ✅ 依赖检查完成
echo.

REM 检查数据库是否初始化
if not exist "backend\.db-initialized" (
    echo 🗄️  初始化数据库...
    cd backend
    call npm run db:init
    call npm run db:seed
    echo. > .db-initialized
    cd ..
    echo ✅ 数据库初始化完成
    echo.
)

echo 🚀 启动服务...
echo.
echo 后端服务: http://localhost:3000 (固定端口)
echo 移动端前端: http://localhost:5173 (固定端口)
echo PC管理端前端: http://localhost:5174 (固定端口)
echo.
echo ⚠️  注意: 端口已设置为固定模式，如果端口被占用将无法启动
echo.
echo 默认管理员账号: admin / admin123
echo.
echo 按 Ctrl+C 停止所有服务
echo.

REM 启动后端服务
start "后端服务" cmd /k "cd backend && npm run dev"

REM 等待后端启动
timeout /t 3 /nobreak >nul

REM 启动移动端前端
start "移动端前端" cmd /k "cd frontend-mobile && npm run dev"

REM 启动管理端前端
start "管理端前端" cmd /k "cd frontend-admin && npm run dev"

echo.
echo ✅ 所有服务已在新窗口中启动
echo.
pause
