<template>
  <div class="payment-records-page">
    <van-nav-bar title="支付记录" fixed placeholder />

    <!-- 支付记录统计 -->
    <div class="record-stats">
      <div class="stat-item" v-for="stat in recordStats" :key="stat.status" @click="filterByStatus(stat.status)">
        <div class="stat-count" :class="{ active: currentStatus === stat.status }">{{ stat.count }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </div>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <div v-if="filteredRecords.length === 0 && !loading" class="empty-state">
          <div class="empty-icon">📋</div>
          <p class="empty-text">暂无支付记录</p>
          <van-button type="primary" round size="small" @click="router.push('/appointments/create')">去预约</van-button>
        </div>

        <div v-for="record in filteredRecords" :key="record.id" class="record-card" @click="goToDetail(record.id)">
          <div class="card-header">
            <div class="hospital-info">
              <van-icon name="hospital-o" class="hospital-icon" />
              <span class="hospital-name">{{ record.appointment?.hospitalName || '未知医院' }}</span>
            </div>
            <van-tag :class="`status-tag status-${record.status}`" round size="medium">{{ getStatusText(record.status) }}</van-tag>
          </div>

          <div class="card-body">
            <div class="info-grid">
              <div class="info-item">
                <van-icon name="location-o" />
                <span class="label">科室</span>
                <span class="value">{{ record.appointment?.department || '-' }}</span>
              </div>
              <div class="info-item">
                <van-icon name="friends-o" />
                <span class="label">陪护师</span>
                <span class="value">{{ record.companion?.name || '-' }}</span>
              </div>
              <div class="info-item full">
                <van-icon name="clock-o" />
                <span class="label">预约时间</span>
                <span class="value">{{ record.appointment ? formatDateTime(record.appointment.appointmentTime) : '-' }}</span>
              </div>
            </div>
            
            <div class="amount-row">
              <span class="amount-label">支付金额</span>
              <span class="amount-value">¥{{ record.amount }}</span>
            </div>
          </div>

          <div class="card-footer" v-if="record.status === 'pending' || (record.status === 'completed' && !record.rating)">
            <van-button v-if="record.status === 'pending'" size="small" type="primary" round @click.stop="goToPay(record.id)">立即支付</van-button>
            <van-button v-if="record.status === 'completed' && !record.rating" size="small" type="primary" round @click.stop="goToRate(record.id)">立即评价</van-button>
          </div>
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { paymentRecordApi } from '../api/payment-record'
import type { PaymentRecord } from '../types'

const router = useRouter()
const records = ref<PaymentRecord[]>([])
const loading = ref(false)
const refreshing = ref(false)
const finished = ref(false)
const currentStatus = ref('')

const recordStats = computed(() => [
  { status: '', label: '全部', count: records.value.length },
  { status: 'pending', label: '待支付', count: records.value.filter(r => r.status === 'pending').length },
  { status: 'in_progress', label: '进行中', count: records.value.filter(r => ['paid', 'in_progress'].includes(r.status)).length },
  { status: 'completed', label: '已完成', count: records.value.filter(r => ['completed', 'rated'].includes(r.status)).length }
])

const filteredRecords = computed(() => {
  if (!currentStatus.value) return records.value
  if (currentStatus.value === 'in_progress') return records.value.filter(r => ['paid', 'in_progress'].includes(r.status))
  if (currentStatus.value === 'completed') return records.value.filter(r => ['completed', 'rated'].includes(r.status))
  return records.value.filter(r => r.status === currentStatus.value)
})

const filterByStatus = (status: string) => { currentStatus.value = status }

const loadRecords = async () => {
  try {
    const response = await paymentRecordApi.getList()
    console.log('Payment records API response:', response)
    if (response.success) {
      records.value = response.data
      console.log('Loaded payment records:', records.value.length)
    }
  } catch (error) {
    console.error('加载支付记录列表失败:', error)
  }
}

const onLoad = async () => { await loadRecords(); loading.value = false; finished.value = true }
const onRefresh = async () => { await loadRecords(); refreshing.value = false }
const goToDetail = (id: string) => { router.push(`/payment-records/${id}`) }
const goToPay = (id: string) => { router.push(`/payment-records/${id}`) }
const goToRate = (id: string) => { router.push(`/payment-records/${id}?action=rate`) }
const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const getStatusText = (status: string) => ({ pending: '待支付', paid: '已支付', in_progress: '进行中', completed: '已完成', cancelled: '已取消', rated: '已评价' }[status] || status)

onMounted(() => { loadRecords() })
</script>

<style scoped>
.payment-records-page {
  background: #f7f8fa;
  min-height: 100vh;
  padding-bottom: 60px;
}

.record-stats {
  display: flex;
  background: white;
  padding: 16px 0;
  margin-bottom: 10px;
}

.stat-item {
  flex: 1;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.stat-item:active {
  opacity: 0.7;
}

.stat-count {
  font-size: 24px;
  font-weight: 700;
  color: #323233;
  margin-bottom: 4px;
}

.stat-count.active {
  color: #00b8a9;
}

.stat-label {
  font-size: 13px;
  color: #969799;
}

.record-card {
  margin: 0 12px 12px 12px;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
}

.record-card:active {
  transform: scale(0.98);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
}

.hospital-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.hospital-icon {
  font-size: 20px;
  color: #00b8a9;
  flex-shrink: 0;
}

.hospital-name {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-tag {
  padding: 4px 12px !important;
  font-size: 12px !important;
  font-weight: 500 !important;
  flex-shrink: 0;
  margin-left: 8px;
}

.status-pending {
  background: #fff7e6 !important;
  color: #fa8c16 !important;
}

.status-paid,
.status-in_progress {
  background: #e6fffb !important;
  color: #00b8a9 !important;
}

.status-completed,
.status-rated {
  background: #e6f7ff !important;
  color: #1890ff !important;
}

.status-cancelled {
  background: #fff1f0 !important;
  color: #ff4d4f !important;
}

.card-body {
  padding: 14px 16px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.info-item.full {
  grid-column: 1 / -1;
}

.info-item .van-icon {
  font-size: 16px;
  color: #969799;
  flex-shrink: 0;
}

.info-item .label {
  color: #969799;
  flex-shrink: 0;
}

.info-item .value {
  color: #323233;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0 0 0;
  border-top: 1px solid #f5f5f5;
}

.amount-label {
  font-size: 14px;
  color: #646566;
}

.amount-value {
  font-size: 22px;
  font-weight: 700;
  color: #ee0a24;
}

.card-footer {
  padding: 12px 16px;
  background: #fafafa;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 14px;
  color: #969799;
  margin-bottom: 20px;
}
</style>
