<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="brand-content">
          <div class="brand-icon">🏥</div>
          <h1>就医陪诊管理系统</h1>
          <p>专业、贴心、高效的医疗陪诊服务管理平台</p>
          <div class="features">
            <div class="feature-item"><el-icon><CircleCheck /></el-icon><span>智能预约管理</span></div>
            <div class="feature-item"><el-icon><CircleCheck /></el-icon><span>陪诊员调度</span></div>
            <div class="feature-item"><el-icon><CircleCheck /></el-icon><span>订单全流程跟踪</span></div>
            <div class="feature-item"><el-icon><CircleCheck /></el-icon><span>数据统计分析</span></div>
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-box">
          <div class="login-header">
            <h2>欢迎登录</h2>
            <p>请输入您的账号信息</p>
          </div>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="0" size="large">
            <el-form-item prop="username">
              <el-input v-model="form.username" placeholder="请输入用户名" :prefix-icon="User" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="form.password" type="password" placeholder="请输入密码" :prefix-icon="Lock" show-password @keyup.enter="handleLogin" />
            </el-form-item>
            <el-form-item>
              <div class="form-options">
                <el-checkbox v-model="rememberMe">记住我</el-checkbox>
                <el-link type="primary">忘记密码？</el-link>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">登 录</el-button>
            </el-form-item>
          </el-form>
          <div class="login-footer">
            <el-divider>演示账号</el-divider>
            <div class="demo-account">
              <el-tag type="info">用户名: admin</el-tag>
              <el-tag type="info">密码: admin123</el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { User, Lock, CircleCheck } from '@element-plus/icons-vue'
import { authApi } from '../api/auth'
import { useAdminStore } from '../stores/admin'

const router = useRouter()
const adminStore = useAdminStore()
const formRef = ref<FormInstance>()
const loading = ref(false)
const rememberMe = ref(false)

const form = reactive({ username: '', password: '' })
const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }]
}

const handleLogin = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const response = await authApi.login(form)
      if (response.success) { adminStore.setToken(response.data.token); adminStore.setAdmin(response.data.admin); ElMessage.success('登录成功'); router.push('/') }
    } catch (error) { console.error('登录失败:', error) } finally { loading.value = false }
  })
}
</script>

<style scoped>
.login-page { 
  min-height: 100vh; 
  background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 50%, #2D3A8C 100%); 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.login-page::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
  animation: rotate 30s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.login-container { 
  display: flex; 
  width: 100%; 
  max-width: 1000px; 
  background: #fff; 
  border-radius: 24px; 
  overflow: hidden; 
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.25);
  position: relative;
  z-index: 1;
}

.login-left { 
  flex: 1; 
  background: linear-gradient(135deg, #1a1f2e 0%, #252d3d 100%); 
  padding: 60px 50px; 
  display: flex; 
  align-items: center; 
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.login-left::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}

.brand-content { 
  color: #fff; 
  text-align: center;
  position: relative;
  z-index: 1;
}

.brand-icon { 
  font-size: 72px; 
  margin-bottom: 24px;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.brand-content h1 { 
  font-size: 28px; 
  font-weight: 700; 
  margin: 0 0 12px;
  letter-spacing: 1px;
}

.brand-content p { 
  font-size: 14px; 
  color: rgba(255, 255, 255, 0.6); 
  margin: 0 0 48px;
  line-height: 1.6;
}

.features { 
  display: flex; 
  flex-direction: column; 
  gap: 18px; 
  text-align: left;
}

.feature-item { 
  display: flex; 
  align-items: center; 
  gap: 14px; 
  font-size: 14px; 
  color: rgba(255, 255, 255, 0.85);
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(4px);
}

.feature-item .el-icon { 
  color: #52C41A; 
  font-size: 20px;
}

.login-right { 
  flex: 1; 
  padding: 60px 50px; 
  display: flex; 
  align-items: center; 
  justify-content: center;
  background: #fff;
}

.login-box { 
  width: 100%; 
  max-width: 360px;
}

.login-header { 
  text-align: center; 
  margin-bottom: 40px;
}

.login-header h2 { 
  font-size: 28px; 
  font-weight: 700; 
  color: #1F2937; 
  margin: 0 0 8px;
}

.login-header p { 
  font-size: 14px; 
  color: #9CA3AF; 
  margin: 0;
}

.form-options { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  width: 100%;
}

.login-btn { 
  width: 100%; 
  height: 50px; 
  font-size: 16px; 
  font-weight: 600;
  border-radius: 12px; 
  background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); 
  border: none;
  box-shadow: 0 4px 16px rgba(79, 110, 247, 0.4);
  transition: all 0.3s ease;
}

.login-btn:hover { 
  background: linear-gradient(135deg, #6B85F9 0%, #4F6EF7 100%);
  box-shadow: 0 6px 24px rgba(79, 110, 247, 0.5);
  transform: translateY(-2px);
}

.login-footer { 
  margin-top: 32px;
}

.demo-account { 
  display: flex; 
  justify-content: center; 
  gap: 12px; 
  flex-wrap: wrap;
}

.demo-account .el-tag {
  padding: 8px 16px;
  font-size: 13px;
}

@media (max-width: 768px) {
  .login-container { flex-direction: column; max-width: 420px; }
  .login-left { padding: 40px 30px; }
  .login-right { padding: 40px 30px; }
  .features { display: none; }
  .brand-icon { font-size: 56px; }
  .brand-content h1 { font-size: 24px; }
}
</style>
