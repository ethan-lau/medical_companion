<template>
  <el-container class="main-layout">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar">
      <div class="logo" :class="{ 'logo-collapse': isCollapse }">
        <div class="logo-icon">🏥</div>
        <transition name="fade">
          <div v-if="!isCollapse" class="logo-text">
            <h2>就医陪诊</h2>
            <p>管理后台</p>
          </div>
        </transition>
      </div>
      
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        router
        background-color="#1e222d"
        text-color="#a3a6ad"
        active-text-color="#fff"
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataLine /></el-icon>
          <template #title>数据概览</template>
        </el-menu-item>
        <el-menu-item index="/appointments">
          <el-icon><Calendar /></el-icon>
          <template #title>预约管理</template>
        </el-menu-item>
        <el-menu-item index="/companions">
          <el-icon><UserFilled /></el-icon>
          <template #title>陪诊员管理</template>
        </el-menu-item>
        <el-menu-item index="/payment-records">
          <el-icon><Document /></el-icon>
          <template #title>支付记录</template>
        </el-menu-item>
        <el-menu-item index="/settings">
          <el-icon><Setting /></el-icon>
          <template #title>系统设置</template>
        </el-menu-item>
      </el-menu>

      <div class="sidebar-footer">
        <el-button 
          :icon="isCollapse ? Expand : Fold" 
          text 
          @click="isCollapse = !isCollapse"
          class="collapse-btn"
        />
      </div>
    </el-aside>

    <el-container class="main-container">
      <el-header class="main-header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">
              <el-icon><HomeFilled /></el-icon>
            </el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <div class="header-time">
            <el-icon><Clock /></el-icon>
            <span>{{ currentTime }}</span>
          </div>
          
          <el-dropdown @command="handleCommand" trigger="click">
            <div class="user-dropdown">
              <el-avatar :size="36" class="user-avatar">
                {{ admin?.username?.charAt(0)?.toUpperCase() || 'A' }}
              </el-avatar>
              <div class="user-info">
                <span class="user-name">{{ admin?.username || '管理员' }}</span>
                <span class="user-role">超级管理员</span>
              </div>
              <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>
                  个人信息
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon><Setting /></el-icon>
                  系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>

      <el-footer class="main-footer">
        <span>© 2025 就医陪诊管理系统 v1.0.0</span>
      </el-footer>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { 
  DataLine, Calendar, UserFilled, Document, ArrowDown, 
  HomeFilled, User, Setting, SwitchButton, Fold, Expand, Clock
} from '@element-plus/icons-vue'
import { useAdminStore } from '../stores/admin'

const route = useRoute()
const router = useRouter()
const adminStore = useAdminStore()

const isCollapse = ref(false)
const currentTime = ref('')
let timeInterval: number

const admin = computed(() => adminStore.admin)
const activeMenu = computed(() => route.path)
const currentTitle = computed(() => route.meta.title as string || '数据概览')

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const handleCommand = async (command: string) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '退出确认', {
        confirmButtonText: '确定退出',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      adminStore.clearAuth()
      router.push('/login')
    } catch (error) {
      // 用户取消
    }
  } else if (command === 'profile') {
    ElMessageBox.alert('个人信息功能开发中', '提示')
  } else if (command === 'settings') {
    ElMessageBox.alert('系统设置功能开发中', '提示')
  }
}

onMounted(() => {
  updateTime()
  timeInterval = window.setInterval(updateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>

<style scoped>
.main-layout {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background: linear-gradient(180deg, #1a1f2e 0%, #252d3d 100%);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 16px rgba(0, 0, 0, 0.08);
}

.logo {
  height: 72px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  gap: 12px;
}

.logo-collapse {
  justify-content: center;
  padding: 0;
}

.logo-icon {
  font-size: 32px;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.logo-text h2 {
  margin: 0;
  font-size: 18px;
  color: #fff;
  font-weight: 600;
  white-space: nowrap;
  letter-spacing: 0.5px;
}

.logo-text p {
  margin: 4px 0 0;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
  white-space: nowrap;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  padding: 16px 0;
}

.sidebar-menu .el-menu-item {
  height: 48px;
  line-height: 48px;
  margin: 4px 12px;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.sidebar-menu .el-menu-item .el-icon {
  font-size: 18px;
}

.sidebar-menu .el-menu-item:hover {
  background-color: rgba(79, 110, 247, 0.12) !important;
  color: #fff !important;
}

.sidebar-menu .el-menu-item.is-active {
  background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%) !important;
  color: #fff !important;
  box-shadow: 0 4px 12px rgba(79, 110, 247, 0.4);
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.collapse-btn {
  width: 100%;
  color: rgba(255, 255, 255, 0.6);
  transition: color 0.2s;
}

.collapse-btn:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.main-container {
  display: flex;
  flex-direction: column;
  background-color: #F3F4F6;
}

.main-header {
  height: 64px;
  background: #fff;
  border-bottom: 1px solid #E5E7EB;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-time {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #9CA3AF;
  font-size: 13px;
  padding: 8px 16px;
  background: #F9FAFB;
  border-radius: 8px;
}

.header-time .el-icon {
  font-size: 16px;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 10px;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.user-dropdown:hover {
  background-color: #F9FAFB;
  border-color: #E5E7EB;
}

.user-avatar {
  background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  color: #1F2937;
  font-weight: 600;
}

.user-role {
  font-size: 11px;
  color: #9CA3AF;
}

.dropdown-icon {
  color: #9CA3AF;
  font-size: 12px;
  transition: transform 0.2s;
}

.user-dropdown:hover .dropdown-icon {
  transform: rotate(180deg);
}

.main-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #F3F4F6;
}

.main-footer {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-top: 1px solid #E5E7EB;
  font-size: 12px;
  color: #9CA3AF;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-16px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
