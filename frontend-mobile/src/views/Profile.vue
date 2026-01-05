<template>
  <div class="profile-page">
    <!-- 用户信息头部 -->
    <div class="profile-header">
      <div class="header-bg"></div>
      <div class="user-section">
        <div class="avatar-wrapper">
          <van-image round width="64" height="64" :src="user?.avatar || 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'" class="avatar" />
          <div class="avatar-badge" v-if="user">
            <van-icon name="checked" />
          </div>
        </div>
        <div class="user-info">
          <h2 class="nickname">{{ user?.nickname || '未登录' }}</h2>
          <p v-if="user?.phone" class="phone"><van-icon name="phone-o" /> {{ user.phone }}</p>
          <p v-else class="login-tip" @click="router.push('/login')">点击登录 →</p>
        </div>
      </div>
    </div>

    <!-- 快捷统计 -->
    <div class="quick-stats">
      <div class="stat-item" @click="router.push('/appointments?status=pending')">
        <div class="stat-icon pending"><van-icon name="clock-o" /></div>
        <div class="stat-number">{{ stats.pending }}</div>
        <div class="stat-label">待分配</div>
      </div>
      <div class="stat-item" @click="router.push('/appointments?status=in_progress')">
        <div class="stat-icon progress"><van-icon name="play-circle-o" /></div>
        <div class="stat-number">{{ stats.inProgress }}</div>
        <div class="stat-label">进行中</div>
      </div>
      <div class="stat-item" @click="router.push('/appointments?status=completed')">
        <div class="stat-icon completed"><van-icon name="checked" /></div>
        <div class="stat-number">{{ stats.completed }}</div>
        <div class="stat-label">已完成</div>
      </div>
    </div>

    <!-- 功能菜单 -->
    <div class="menu-section">
      <van-cell-group inset class="menu-group">
        <van-cell title="我的预约" icon="notes-o" is-link to="/appointments" size="large">
          <template #right-icon><van-icon name="arrow" class="cell-arrow" /></template>
        </van-cell>
        <van-cell title="支付记录" icon="orders-o" is-link to="/payment-records" size="large">
          <template #right-icon><van-icon name="arrow" class="cell-arrow" /></template>
        </van-cell>
      </van-cell-group>

      <van-cell-group inset class="menu-group">
        <van-cell title="联系客服" icon="service-o" is-link @click="handleContact" size="large">
          <template #right-icon><van-icon name="arrow" class="cell-arrow" /></template>
        </van-cell>
        <van-cell title="常见问题" icon="question-o" is-link @click="showToast('功能开发中')" size="large">
          <template #right-icon><van-icon name="arrow" class="cell-arrow" /></template>
        </van-cell>
        <van-cell title="关于我们" icon="info-o" is-link @click="showAbout" size="large">
          <template #right-icon><van-icon name="arrow" class="cell-arrow" /></template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 退出登录 -->
    <div class="logout-section" v-if="user">
      <van-button block round plain type="danger" @click="handleLogout" size="large">退出登录</van-button>
    </div>

    <!-- 版本信息 -->
    <div class="version-info">
      <p>就医陪诊 v1.0.0</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast, showDialog } from 'vant'
import { useUserStore } from '../stores/user'
import { appointmentApi } from '../api/appointment'

const router = useRouter()
const userStore = useUserStore()
const user = computed(() => userStore.user)
const stats = ref({ pending: 0, inProgress: 0, completed: 0 })

const loadStats = async () => {
  try {
    const response = await appointmentApi.getList()
    if (response.success) {
      const appointments = response.data
      stats.value = {
        pending: appointments.filter((a: any) => a.status === 'pending').length,
        inProgress: appointments.filter((a: any) => a.status === 'in_progress' || a.status === 'assigned').length,
        completed: appointments.filter((a: any) => a.status === 'completed').length
      }
    }
  } catch (error) { console.error('Failed to load stats:', error) }
}

onMounted(async () => {
  if (!user.value) await userStore.loadUser()
  await loadStats()
})

const handleContact = () => {
  showDialog({ title: '联系客服', message: '客服热线：400-888-8888\n服务时间：7×24小时', confirmButtonText: '知道了' })
}

const showAbout = () => {
  showDialog({ title: '关于我们', message: '就医陪诊是一款专业的医疗陪诊服务平台，致力于为用户提供贴心、专业的陪诊服务。', confirmButtonText: '知道了' })
}

const handleLogout = async () => {
  try {
    await showConfirmDialog({ title: '确认退出', message: '确定要退出登录吗？' })
    userStore.clearAuth()
    showToast('已退出登录')
    router.push('/login')
  } catch (error) { /* 用户取消 */ }
}
</script>

<style scoped>
.profile-page { background: var(--bg-primary); min-height: 100vh; }

.profile-header { background: var(--primary-gradient); padding: 30px 12px 50px; position: relative; overflow: hidden; }
.header-bg { position: absolute; top: -50px; right: -50px; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%; }
.user-section { display: flex; align-items: center; gap: 20px; position: relative; z-index: 1; }
.avatar-wrapper { position: relative; }
.avatar { border: 3px solid rgba(255,255,255,0.3); box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
.avatar-badge { position: absolute; bottom: 0; right: 0; width: 20px; height: 20px; background: var(--success-color); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; border: 2px solid white; }
.user-info { flex: 1; color: white; }
.nickname { font-size: 18px; font-weight: 700; margin-bottom: 4px; }
.phone { font-size: 14px; opacity: 0.9; display: flex; align-items: center; gap: 6px; }
.login-tip { font-size: 14px; opacity: 0.9; cursor: pointer; }

.quick-stats { display: flex; background: white; margin: -25px 0 0; border-radius: 12px 12px 0 0; padding: 16px 0; box-shadow: none; position: relative; z-index: 2; border-bottom: 1px solid #eee; }
.stat-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer; transition: all var(--transition-fast); }
.stat-item:active { transform: scale(0.95); }
.stat-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 16px; }
.stat-icon.pending { background: rgba(255, 179, 0, 0.1); color: var(--warning-color); }
.stat-icon.progress { background: rgba(0, 184, 169, 0.1); color: var(--primary-color); }
.stat-icon.completed { background: rgba(0, 200, 83, 0.1); color: var(--success-color); }
.stat-number { font-size: 18px; font-weight: 700; color: var(--text-primary); }
.stat-label { font-size: 11px; color: var(--text-tertiary); }

.menu-section { padding: 0; }
.menu-group { margin: 0 !important; border-radius: 0 !important; box-shadow: none !important; border-bottom: 8px solid var(--bg-primary); }
:deep(.van-cell) { padding: 14px 12px !important; }
:deep(.van-cell__left-icon) { font-size: 18px !important; color: var(--primary-color) !important; margin-right: 10px !important; }
:deep(.van-cell__title) { font-size: 14px !important; }
.cell-arrow { color: var(--text-tertiary) !important; font-size: 16px !important; }

.logout-section { padding: 16px 12px; }
:deep(.logout-section .van-button) { height: 44px !important; font-size: 15px !important; border-radius: 8px !important; }

.version-info { text-align: center; padding: 20px; }
.version-info p { font-size: 12px; color: var(--text-tertiary); }
</style>
