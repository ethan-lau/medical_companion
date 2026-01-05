<template>
  <div class="appointment-detail-page">
    <van-nav-bar
      title="预约详情"
      left-arrow
      @click-left="router.back()"
      fixed
      placeholder
    />

    <van-skeleton :loading="loading" :row="10">
      <div v-if="appointment" class="detail-content">
        <!-- 状态标签 -->
        <div class="status-section">
          <van-tag 
            :type="getStatusType(appointment.status)" 
            size="large" 
            round
          >
            {{ getStatusText(appointment.status) }}
          </van-tag>
        </div>

        <!-- 患者信息 -->
        <van-cell-group inset title="患者信息" class="info-group">
          <van-cell title="患者姓名" :value="appointment.patientName" />
          <van-cell title="联系电话" :value="appointment.patientPhone" />
          <van-cell title="年龄" :value="appointment.patientAge + '岁'" />
          <van-cell title="性别" :value="appointment.patientGender === 'male' ? '男' : '女'" />
          <van-cell 
            v-if="appointment.medicalCondition" 
            title="病情描述" 
            :label="appointment.medicalCondition"
          />
        </van-cell-group>

        <!-- 就诊信息 -->
        <van-cell-group inset title="就诊信息" class="info-group">
          <van-cell title="就诊医院" :value="appointment.hospitalName" />
          <van-cell title="医院地址" :value="appointment.hospitalAddress" />
          <van-cell title="就诊科室" :value="appointment.department" />
          <van-cell title="预约时间" :value="formatDateTime(appointment.appointmentTime)" />
        </van-cell-group>

        <!-- 陪诊员信息 -->
        <van-cell-group v-if="appointment.companion" inset title="陪诊员信息" class="info-group">
          <van-cell title="姓名" :value="appointment.companion.name" />
          <van-cell title="性别" :value="appointment.companion.gender === 'male' ? '男' : '女'" />
          <van-cell title="年龄" :value="appointment.companion.age + '岁'" />
          <van-cell title="联系电话" :value="appointment.companion.phone" />
          <van-cell 
            v-if="appointment.companion.experience" 
            title="从业年限" 
            :value="`${appointment.companion.experience}年`" 
          />
          <van-cell title="评分">
            <template #value>
              <van-rate 
                v-model="appointment.companion.rating" 
                readonly 
                size="14"
                color="#ff976a"
              />
              <span class="rating-text">{{ appointment.companion.rating }}</span>
            </template>
          </van-cell>
        </van-cell-group>

        <!-- 特殊需求 -->
        <van-cell-group v-if="appointment.specialRequirements" inset title="特殊需求" class="info-group">
          <van-cell>
            <template #default>
              <div class="requirements-text">{{ appointment.specialRequirements }}</div>
            </template>
          </van-cell>
        </van-cell-group>

        <!-- 底部占位 -->
        <div class="bottom-placeholder"></div>
      </div>
    </van-skeleton>

    <!-- 底部操作栏 -->
    <div v-if="appointment && !loading && shouldShowActions()" class="action-bar">
      <van-button
        v-if="appointment.status === 'pending'"
        type="danger"
        size="large"
        round
        block
        @click="handleCancel"
      >
        取消预约
      </van-button>
      <van-button
        v-if="appointment.status === 'assigned' && !appointment.paymentRecord"
        type="primary"
        size="large"
        round
        block
        @click="handleCreateOrder"
      >
        创建支付记录
      </van-button>
      <van-button
        v-if="appointment.paymentRecord"
        type="success"
        size="large"
        round
        block
        @click="goToPaymentRecord"
      >
        查看支付记录
      </van-button>
    </div>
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
const appointment = ref<Appointment | null>(null)
const loading = ref(true)

const loadDetail = async () => {
  try {
    const id = route.params.id as string
    const response = await appointmentApi.getDetail(id)
    
    if (response.success) {
      appointment.value = response.data
    }
  } catch (error) {
    console.error('加载预约详情失败:', error)
    showToast('加载失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = async () => {
  try {
    await showConfirmDialog({
      title: '确认取消',
      message: '确定要取消这个预约吗？'
    })
    
    showToast({
      type: 'loading',
      message: '正在取消...',
      forbidClick: true,
      duration: 0
    })
    
    await appointmentApi.cancel(appointment.value!.id)
    showToast({
      type: 'success',
      message: '取消成功'
    })
    
    setTimeout(() => {
      router.back()
    }, 1000)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消预约失败:', error)
      showToast({
        type: 'fail',
        message: '取消失败'
      })
    }
  }
}

const handleCreateOrder = async () => {
  try {
    showToast({
      type: 'loading',
      message: '正在创建支付记录...',
      forbidClick: true,
      duration: 0
    })
    
    const response = await paymentRecordApi.create(appointment.value!.id)
    if (response.success) {
      showToast({
        type: 'success',
        message: '支付记录创建成功'
      })
      setTimeout(() => {
        router.push(`/payment-records/${response.data.id}`)
      }, 1000)
    }
  } catch (error) {
    console.error('创建支付记录失败:', error)
    showToast({
      type: 'fail',
      message: '创建支付记录失败'
    })
  }
}

const goToPaymentRecord = () => {
  router.push(`/payment-records/${appointment.value!.paymentRecord!.id}`)
}

const shouldShowActions = () => {
  if (!appointment.value) return false
  return appointment.value.status === 'pending' || 
         (appointment.value.status === 'assigned' && !appointment.value.paymentRecord) ||
         appointment.value.paymentRecord
}

const getStatusIcon = (status: string) => {
  const iconMap: Record<string, string> = {
    pending: 'clock-o',
    assigned: 'checked',
    in_progress: 'play-circle-o',
    completed: 'success',
    cancelled: 'cross'
  }
  return iconMap[status] || 'info-o'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    pending: 'warning',
    assigned: 'primary',
    in_progress: 'success',
    completed: 'default',
    cancelled: 'danger'
  }
  return typeMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待分配',
    assigned: '已分配',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const formatDateTime = (dateTimeStr: string) => {
  const date = new Date(dateTimeStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadDetail()
})
</script>

<style scoped>
.appointment-detail-page {
  background: #f7f8fa;
  padding-bottom: 80px;
}

.detail-content {
  padding: 12px 0;
}

/* 状态区域 */
.status-section {
  text-align: center;
  padding: 20px 0;
}

/* 信息组 */
.info-group {
  margin: 12px 0;
}

.info-group :deep(.van-cell-group__title) {
  padding-left: 16px;
  font-size: 14px;
  font-weight: 500;
  color: #969799;
}

.info-group :deep(.van-cell) {
  padding: 12px 16px;
}

.info-group :deep(.van-cell__title) {
  color: #646566;
  font-size: 14px;
}

.info-group :deep(.van-cell__value) {
  color: #323233;
  font-size: 14px;
}

.info-group :deep(.van-cell__label) {
  margin-top: 8px;
  color: #969799;
  font-size: 13px;
  line-height: 1.6;
}

.rating-text {
  margin-left: 6px;
  color: #ff976a;
  font-size: 13px;
}

/* 特殊需求 */
.requirements-text {
  padding: 8px 0;
  line-height: 1.6;
  color: #646566;
  font-size: 14px;
}

/* 底部占位 */
.bottom-placeholder {
  height: 20px;
}

/* 底部操作栏 */
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: white;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
  z-index: 100;
}

.action-bar .van-button {
  height: 44px;
  font-size: 15px;
}
</style>
