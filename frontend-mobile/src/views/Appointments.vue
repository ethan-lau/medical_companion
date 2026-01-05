<template>
  <div class="appointments-page">
    <van-nav-bar title="我的预约" fixed placeholder>
      <template #right>
        <van-button type="primary" size="small" round icon="plus" @click="goToCreate">新建</van-button>
      </template>
    </van-nav-bar>

    <van-tabs v-model:active="activeTab" @change="handleTabChange" sticky animated swipeable style="margin-bottom: 10px;">
      <van-tab title="全部" name="all" />
      <van-tab title="待分配" name="pending" />
      <van-tab title="进行中" name="in_progress" />
      <van-tab title="已完成" name="completed" />
    </van-tabs>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list v-model:loading="loading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <div v-if="appointments.length === 0 && !loading" class="empty-state">
          <div class="empty-icon">📅</div>
          <p class="empty-text">暂无预约记录</p>
          <van-button round type="primary" @click="goToCreate">立即预约</van-button>
        </div>

        <div v-for="appointment in appointments" :key="appointment.id" class="appointment-card" @click="goToDetail(appointment.id)">
          <div class="card-header">
            <div class="hospital-info">
              <van-icon name="hospital-o" class="hospital-icon" />
              <span class="hospital-name">{{ appointment.hospitalName }}</span>
            </div>
            <van-tag :class="`status-tag status-${appointment.status}`" round size="medium">{{ getStatusText(appointment.status) }}</van-tag>
          </div>

          <div class="card-body">
            <div class="info-grid">
              <div class="info-item">
                <van-icon name="user-o" />
                <span class="label">患者</span>
                <span class="value">{{ appointment.patientName }}</span>
              </div>
              <div class="info-item">
                <van-icon name="location-o" />
                <span class="label">科室</span>
                <span class="value">{{ appointment.department }}</span>
              </div>
              <div class="info-item full">
                <van-icon name="clock-o" />
                <span class="label">时间</span>
                <span class="value">{{ formatDateTime(appointment.appointmentTime) }}</span>
              </div>
            </div>
            
            <div v-if="appointment.companion" class="companion-info">
              <van-icon name="friends-o" />
              <span>陪诊员：{{ appointment.companion.name }}</span>
              <van-rate v-if="appointment.companion.rating" :model-value="appointment.companion.rating" readonly size="12" />
            </div>
          </div>

          <div v-if="shouldShowActions(appointment)" class="card-footer">
            <van-button v-if="appointment.status === 'pending'" size="small" plain hairline @click.stop="handleCancel(appointment.id)">取消预约</van-button>
            <van-button v-if="appointment.status === 'assigned' && !appointment.paymentRecord" size="small" type="primary" @click.stop="handleCreateOrder(appointment.id)">创建支付记录</van-button>
            <van-button v-if="appointment.paymentRecord" size="small" type="success" @click.stop="goToPaymentRecord(appointment.paymentRecord.id)">查看支付记录</van-button>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { appointmentApi } from '../api/appointment'
import { paymentRecordApi } from '../api/payment-record'
import type { Appointment } from '../types'

const router = useRouter()
const route = useRoute()
const activeTab = ref('all')
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const refreshing = ref(false)
const finished = ref(false)

onMounted(() => {
  const statusParam = route.query.status as string
  if (statusParam) activeTab.value = statusParam
  loadAppointments()
})

const loadAppointments = async () => {
  try {
    let status = activeTab.value === 'all' ? undefined : activeTab.value
    if (activeTab.value === 'in_progress') {
      const response = await appointmentApi.getList()
      if (response.success) appointments.value = response.data.filter((a: any) => a.status === 'assigned' || a.status === 'in_progress')
    } else {
      const response = await appointmentApi.getList({ status })
      if (response.success) appointments.value = response.data
    }
  } catch (error) { console.error('加载预约列表失败:', error) }
}

const onLoad = async () => { await loadAppointments(); loading.value = false; finished.value = true }
const onRefresh = async () => { await loadAppointments(); refreshing.value = false }
const handleTabChange = () => { appointments.value = []; finished.value = false; loadAppointments() }
const goToDetail = (id: string) => { router.push(`/appointments/${id}`) }
const goToCreate = () => { router.push('/appointments/create') }
const goToPaymentRecord = (paymentRecordId: string) => { router.push(`/payment-records/${paymentRecordId}`) }

const handleCancel = async (id: string) => {
  try {
    await showConfirmDialog({ title: '确认取消', message: '确定要取消这个预约吗？' })
    await appointmentApi.cancel(id)
    showToast('取消成功')
    loadAppointments()
  } catch (error) { if (error !== 'cancel') console.error('取消预约失败:', error) }
}

const handleCreateOrder = async (appointmentId: string) => {
  try {
    const response = await paymentRecordApi.create(appointmentId)
    if (response.success) { showToast('支付记录创建成功'); router.push(`/payment-records/${response.data.id}`) }
  } catch (error) { console.error('创建支付记录失败:', error) }
}

const shouldShowActions = (appointment: Appointment) => appointment.status === 'pending' || (appointment.status === 'assigned' && !appointment.paymentRecord) || appointment.paymentRecord

const getStatusText = (status: string) => ({ pending: '待分配', assigned: '已分配', in_progress: '进行中', completed: '已完成', cancelled: '已取消' }[status] || status)

const formatDateTime = (dateTimeStr: string) => new Date(dateTimeStr).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
</script>

<style scoped>
.appointments-page { background: var(--bg-primary); min-height: 100vh; padding-bottom: env(safe-area-inset-bottom); }

.appointment-card { margin: 0; background: white; border-radius: 0; overflow: hidden; box-shadow: none; border-bottom: 1px solid #eee; }
.appointment-card:active { background: #f9f9f9; }

.card-header { display: flex; justify-content: space-between; align-items: center; padding: 12px; border-bottom: 1px solid #f5f5f5; }
.hospital-info { display: flex; align-items: center; flex: 1; min-width: 0; }
.hospital-icon { font-size: 18px; color: var(--primary-color); margin-right: 8px; flex-shrink: 0; }
.hospital-name { font-size: 15px; font-weight: 600; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.status-tag { padding: 2px 8px !important; font-size: 11px !important; font-weight: 500 !important; }
.status-pending { background: rgba(255, 179, 0, 0.1) !important; color: var(--warning-color) !important; }
.status-assigned { background: rgba(33, 150, 243, 0.1) !important; color: var(--info-color) !important; }
.status-in_progress { background: rgba(0, 184, 169, 0.1) !important; color: var(--primary-color) !important; }
.status-completed { background: rgba(0, 200, 83, 0.1) !important; color: var(--success-color) !important; }
.status-cancelled { background: rgba(255, 82, 82, 0.1) !important; color: var(--danger-color) !important; }

.card-body { padding: 10px 12px; }
.info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.info-item { display: flex; align-items: center; gap: 4px; font-size: 13px; }
.info-item.full { grid-column: span 2; }
.info-item .van-icon { font-size: 14px; color: var(--text-tertiary); }
.info-item .label { color: var(--text-tertiary); font-size: 12px; }
.info-item .value { color: var(--text-primary); }

.companion-info { display: flex; align-items: center; gap: 6px; margin-top: 8px; padding: 8px 10px; background: rgba(0, 184, 169, 0.06); border-radius: 6px; font-size: 13px; color: var(--primary-dark); }
.companion-info .van-icon { font-size: 16px; color: var(--primary-color); }

.card-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 12px; border-top: 1px solid #f5f5f5; background: #fafafa; }

.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; }
.empty-icon { font-size: 48px; margin-bottom: 12px; }
.empty-text { font-size: 14px; color: var(--text-tertiary); margin-bottom: 16px; }

:deep(.van-nav-bar__right .van-button) { height: 28px !important; padding: 0 12px !important; font-size: 12px !important; }
:deep(.van-tabs) { margin: 0; }
:deep(.van-tabs__wrap) { height: 40px !important; }
:deep(.van-tabs__nav) { padding: 0 !important; background: white !important; }
:deep(.van-tab) { padding: 0 !important; font-size: 14px !important; line-height: 40px !important; }
:deep(.van-tabs__line) { bottom: 0 !important; }
:deep(.van-nav-bar) { height: 44px !important; }
:deep(.van-nav-bar__content) { height: 44px !important; }
</style>
