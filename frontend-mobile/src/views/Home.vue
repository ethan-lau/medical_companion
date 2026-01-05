<template>
  <div class="home-page">
    <!-- 顶部横幅 -->
    <div class="hero-section">
      <div class="hero-bg-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
      <div class="hero-content">
        <div class="hero-badge">
          <van-icon name="medal-o" />
          专业医疗陪诊平台
        </div>
        <h1 class="hero-title">让就医不再孤单</h1>
        <p class="hero-subtitle">全程陪同 · 贴心服务 · 安心就医</p>
        
        <div class="hero-action">
          <van-button 
            class="btn-hero"
            size="large" 
            round 
            block
            @click="router.push('/appointments/create')"
          >
            <van-icon name="plus" />
            立即预约陪诊
          </van-button>
        </div>
      </div>
    </div>

    <!-- 服务特色 -->
    <div class="features-section">
      <div class="features-grid">
        <div class="feature-item" v-for="(feature, index) in features" :key="feature.title">
          <div class="feature-icon" :class="`feature-icon-${index + 1}`">
            <van-icon :name="feature.icon" />
          </div>
          <div class="feature-text">
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据统计 -->
    <div class="stats-section">
      <div class="stats-card">
        <div class="stat-item" v-for="stat in stats" :key="stat.label">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <!-- 服务项目 -->
    <div class="services-section">
      <div class="section-header">
        <h2>服务项目</h2>
        <span class="section-desc">多种服务满足您的需求</span>
      </div>
      <div class="services-grid">
        <div 
          class="service-item"
          v-for="(service, index) in services"
          :key="service.name"
          @click="handleServiceClick(service)"
        >
          <div class="service-icon" :class="`service-icon-${index + 1}`">
            <van-icon :name="service.icon" />
          </div>
          <span class="service-name">{{ service.name }}</span>
        </div>
      </div>
    </div>

    <!-- 服务流程 -->
    <div class="process-section">
      <div class="section-header">
        <h2>服务流程</h2>
        <span class="section-desc">简单几步，轻松预约</span>
      </div>
      <div class="process-timeline">
        <div class="process-item" v-for="(step, index) in steps" :key="index">
          <div class="process-dot">
            <span>{{ index + 1 }}</span>
          </div>
          <div class="process-content">
            <h4>{{ step.title }}</h4>
            <p>{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部信息 -->
    <div class="footer-section">
      <div class="contact-card">
        <div class="contact-item">
          <div class="contact-icon">
            <van-icon name="phone-o" />
          </div>
          <div class="contact-info">
            <span class="label">客服热线</span>
            <span class="value">400-888-8888</span>
          </div>
        </div>
        <div class="contact-divider"></div>
        <div class="contact-item">
          <div class="contact-icon">
            <van-icon name="clock-o" />
          </div>
          <div class="contact-info">
            <span class="label">服务时间</span>
            <span class="value">7×24小时</span>
          </div>
        </div>
      </div>
      <p class="copyright">© 2025 就医陪诊 · 让健康更简单</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()

const features = [
  { icon: 'friends-o', title: '专业陪诊', desc: '持证上岗' },
  { icon: 'clock-o', title: '准时服务', desc: '绝不迟到' },
  { icon: 'shield-o', title: '安全保障', desc: '全程保险' },
  { icon: 'like-o', title: '贴心周到', desc: '好评如潮' }
]

const stats = [
  { value: '10000+', label: '服务人次' },
  { value: '500+', label: '陪诊员' },
  { value: '98%', label: '好评率' }
]

const services = [
  { name: '门诊陪诊', icon: 'hospital-o' },
  { name: '检查陪同', icon: 'records-o' },
  { name: '取药代办', icon: 'bag-o' },
  { name: '住院陪护', icon: 'friends-o' },
  { name: '报告代取', icon: 'description' },
  { name: '更多服务', icon: 'apps-o' }
]

const steps = [
  { title: '在线预约', desc: '填写就诊信息' },
  { title: '匹配陪诊员', desc: '系统智能分配' },
  { title: '确认支付', desc: '安全便捷支付' },
  { title: '开始服务', desc: '全程贴心陪同' }
]

const handleServiceClick = (service: any) => {
  if (service.name === '更多服务') {
    showToast('更多服务即将上线')
  } else {
    router.push({
      path: '/appointments/create',
      query: { serviceType: service.name }
    })
  }
}
</script>

<style scoped>
.home-page {
  background: var(--bg-primary);
  padding-bottom: 20px;
}

/* 顶部横幅 */
.hero-section {
  background: var(--primary-gradient);
  padding: 50px 16px 50px;
  position: relative;
  overflow: hidden;
}

.hero-bg-shapes {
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
  width: 200px;
  height: 200px;
  top: -60px;
  right: -40px;
}

.shape-2 {
  width: 150px;
  height: 150px;
  bottom: -30px;
  left: -30px;
}

.shape-3 {
  width: 80px;
  height: 80px;
  top: 40%;
  right: 20%;
  background: rgba(255, 255, 255, 0.05);
}

.hero-content {
  position: relative;
  z-index: 1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 12px;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  margin-bottom: 16px;
  backdrop-filter: blur(4px);
}

.hero-title {
  color: white;
  font-size: 30px;
  font-weight: 700;
  margin-bottom: 10px;
  letter-spacing: 1px;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 15px;
  margin-bottom: 32px;
  letter-spacing: 2px;
}

.btn-hero {
  background: white !important;
  color: var(--primary-color) !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  height: 52px !important;
  border: none !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15) !important;
}

.btn-hero .van-icon {
  margin-right: 8px;
  font-size: 18px;
}

/* 服务特色 */
.features-section {
  padding: 0 12px;
  margin-top: -24px;
  position: relative;
  z-index: 2;
}

.features-grid {
  background: white;
  border-radius: var(--radius-xl);
  padding: 24px 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  box-shadow: var(--shadow-lg);
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 14px;
}

.feature-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 22px;
  flex-shrink: 0;
}

.feature-icon-1 { background: linear-gradient(135deg, #00B8A9, #00D4C8); }
.feature-icon-2 { background: linear-gradient(135deg, #FF6B6B, #FF8E8E); }
.feature-icon-3 { background: linear-gradient(135deg, #4ECDC4, #7FDBDA); }
.feature-icon-4 { background: linear-gradient(135deg, #6C5CE7, #A29BFE); }

.feature-text h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.feature-text p {
  font-size: 12px;
  color: var(--text-tertiary);
}

/* 数据统计 */
.stats-section {
  padding: 24px 12px;
}

.stats-card {
  display: flex;
  background: linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%);
  padding: 28px 0;
  border-radius: var(--radius-xl);
  box-shadow: 0 8px 24px rgba(108, 92, 231, 0.3);
}

.stat-item {
  flex: 1;
  text-align: center;
  position: relative;
}

.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: white;
  margin-bottom: 6px;
}

.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
}

/* 区块头部 */
.section-header {
  padding: 24px 12px 16px;
}

.section-header h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.section-desc {
  font-size: 13px;
  color: var(--text-tertiary);
}

/* 服务项目 */
.services-section {
  background: white;
  padding-bottom: 24px;
  margin-bottom: 12px;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px 8px;
  padding: 0 12px;
}

.service-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.service-icon {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 28px;
  transition: transform var(--transition-fast);
  box-shadow: var(--shadow-md);
}

.service-item:active .service-icon {
  transform: scale(0.92);
}

.service-icon-1 { background: linear-gradient(135deg, #00B8A9, #00D4C8); }
.service-icon-2 { background: linear-gradient(135deg, #FF6B6B, #FF8E8E); }
.service-icon-3 { background: linear-gradient(135deg, #4ECDC4, #7FDBDA); }
.service-icon-4 { background: linear-gradient(135deg, #6C5CE7, #A29BFE); }
.service-icon-5 { background: linear-gradient(135deg, #FFB300, #FFCA28); }
.service-icon-6 { background: linear-gradient(135deg, #78909C, #90A4AE); }

.service-name {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}

/* 服务流程 */
.process-section {
  background: white;
  padding-bottom: 28px;
  margin-bottom: 12px;
}

.process-timeline {
  padding: 0 12px 0 28px;
  position: relative;
}

.process-timeline::before {
  content: '';
  position: absolute;
  left: 35px;
  top: 24px;
  bottom: 24px;
  width: 2px;
  background: linear-gradient(180deg, var(--primary-color) 0%, var(--primary-light) 100%);
  border-radius: 1px;
}

.process-item {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 18px 0;
  position: relative;
}

.process-dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--primary-gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
  box-shadow: var(--shadow-primary);
  position: relative;
  z-index: 1;
}

.process-content h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.process-content p {
  font-size: 13px;
  color: var(--text-tertiary);
}

/* 底部信息 */
.footer-section {
  padding: 0 12px 20px;
}

.contact-card {
  display: flex;
  background: white;
  border-radius: var(--radius-xl);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

.contact-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.contact-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: rgba(0, 184, 169, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
  font-size: 22px;
}

.contact-info {
  display: flex;
  flex-direction: column;
}

.contact-info .label {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-bottom: 2px;
}

.contact-info .value {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.contact-divider {
  width: 1px;
  background: var(--border-color);
  margin: 0 16px;
}

.copyright {
  text-align: center;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 20px;
}
</style>
