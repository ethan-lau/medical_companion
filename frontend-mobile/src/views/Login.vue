<template>
  <div class="login-page">
    <div class="bg-shapes">
      <div class="shape shape-1"></div>
      <div class="shape shape-2"></div>
      <div class="shape shape-3"></div>
    </div>

    <div class="login-content">
      <div class="logo-section">
        <div class="logo-wrapper">
          <div class="logo">🏥</div>
          <div class="logo-ring"></div>
        </div>
        <h1>就医陪诊</h1>
        <p class="subtitle">专业陪诊服务，让就医更安心</p>
      </div>

      <div class="login-card">
        <div class="card-header">
          <h2>欢迎登录</h2>
          <p>登录后享受更多服务</p>
        </div>

        <van-button
          class="wechat-btn"
          size="large"
          round
          block
          @click="handleWeChatLogin"
          :loading="loading"
        >
          <van-icon name="wechat" />
          微信一键登录
        </van-button>

        <div class="divider">
          <span>其他方式</span>
        </div>

        <div class="other-login">
          <div class="login-option" @click="showToast('手机号登录即将上线')">
            <van-icon name="phone-o" />
            <span>手机号</span>
          </div>
          <div class="login-option" @click="showToast('游客模式即将上线')">
            <van-icon name="user-o" />
            <span>游客</span>
          </div>
        </div>

        <div class="tips">
          <van-checkbox v-model="agreed" icon-size="16px">
            <span class="tips-text">
              我已阅读并同意
              <a href="#" @click.prevent>《用户协议》</a>
              和
              <a href="#" @click.prevent>《隐私政策》</a>
            </span>
          </van-checkbox>
        </div>
      </div>

      <div class="footer-text">
        <p>© 2025 就医陪诊 · 让健康更简单</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { authApi } from '../api/auth'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const agreed = ref(true)

const handleWeChatLogin = async () => {
  if (!agreed.value) {
    showToast('请先同意用户协议和隐私政策')
    return
  }

  loading.value = true
  
  try {
    let response
    
    if (import.meta.env.DEV) {
      response = await authApi.devLogin()
    } else {
      const mockCode = 'mock_wechat_code_' + Date.now()
      response = await authApi.wechatLogin({ code: mockCode })
    }
    
    if (response.success) {
      userStore.setToken(response.data.token)
      userStore.setUser(response.data.userInfo)
      showToast({
        type: 'success',
        message: '登录成功'
      })
      router.push('/appointments')
    }
  } catch (error) {
    console.error('登录失败:', error)
    showToast('登录失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: var(--primary-gradient);
  position: relative;
  overflow: hidden;
}

.bg-shapes {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
}

.shape-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  right: -80px;
  animation: float 8s ease-in-out infinite;
}

.shape-2 {
  width: 200px;
  height: 200px;
  bottom: 10%;
  left: -60px;
  animation: float 6s ease-in-out infinite reverse;
}

.shape-3 {
  width: 100px;
  height: 100px;
  top: 40%;
  right: 10%;
  background: rgba(255, 255, 255, 0.05);
  animation: float 10s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
}

.login-content {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 40px 16px;
}

.logo-section {
  text-align: center;
  color: white;
  margin-bottom: 40px;
}

.logo-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: 20px;
}

.logo {
  font-size: 72px;
  position: relative;
  z-index: 1;
  animation: pulse 2s ease-in-out infinite;
}

.logo-ring {
  position: absolute;
  inset: -10px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: ring-pulse 2s ease-in-out infinite;
}

@keyframes ring-pulse {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.1); opacity: 0.2; }
}

.logo-section h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 10px;
  letter-spacing: 2px;
}

.subtitle {
  font-size: 15px;
  opacity: 0.9;
  letter-spacing: 1px;
}

.login-card {
  background: white;
  border-radius: var(--radius-xl);
  padding: 28px 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.card-header {
  text-align: center;
  margin-bottom: 28px;
}

.card-header h2 {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.card-header p {
  font-size: 14px;
  color: var(--text-tertiary);
}

.wechat-btn {
  background: linear-gradient(135deg, #07C160 0%, #2DC84D 100%) !important;
  border: none !important;
  height: 52px !important;
  font-size: 17px !important;
  font-weight: 600 !important;
  box-shadow: 0 8px 24px rgba(7, 193, 96, 0.3) !important;
}

.wechat-btn .van-icon {
  margin-right: 10px;
  font-size: 22px;
}

.divider {
  display: flex;
  align-items: center;
  margin: 28px 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-color);
}

.divider span {
  padding: 0 16px;
  font-size: 13px;
  color: var(--text-tertiary);
}

.other-login {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 24px;
}

.login-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform var(--transition-fast);
}

.login-option:active {
  transform: scale(0.95);
}

.login-option .van-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--bg-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  color: var(--text-secondary);
}

.login-option span {
  font-size: 12px;
  color: var(--text-tertiary);
}

.tips {
  display: flex;
  justify-content: center;
}

.tips-text {
  font-size: 12px;
  color: var(--text-tertiary);
  line-height: 1.6;
}

.tips-text a {
  color: var(--primary-color);
  text-decoration: none;
}

.footer-text {
  text-align: center;
  margin-top: 32px;
}

.footer-text p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}
</style>
