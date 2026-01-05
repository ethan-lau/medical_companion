<template>
  <div class="payment-record-detail-page">
    <van-nav-bar title="支付记录详情" left-arrow @click-left="router.back()" fixed placeholder />

    <van-skeleton :loading="loading" :row="10">
      <div v-if="record" class="detail-content">
        <!-- 支付记录状态卡片 -->
        <div class="status-card">
          <div class="status-icon">
            <van-icon :name="getStatusIcon(record.status)" />
          </div>
          <div class="status-text">{{ getStatusText(record.status) }}</div>
          <div class="amount-display">
            <span class="currency">¥</span>
            <span class="amount">{{ record.amount }}</span>
          </div>
          
          <!-- 费用明细 -->
          <div v-if="record.priceBreakdown && record.priceBreakdown.length" class="price-breakdown">
            <div class="breakdown-title">费用明细</div>
            <div class="breakdown-list">
              <div class="breakdown-item" v-for="item in record.priceBreakdown" :key="item.name">
                <span class="item-name">{{ item.name }}</span>
                <span class="item-amount">¥{{ item.amount.toFixed(2) }}</span>
              </div>
            </div>
          </div>
          
          <div class="record-meta">
            <div class="meta-item">
              <span class="label">记录编号</span>
              <span class="value">{{ record.recordNo }}</span>
            </div>
            <div class="meta-item">
              <span class="label">创建时间</span>
              <span class="value">{{ formatDate(record.createdAt) }}</span>
            </div>
          </div>
        </div>

        <!-- 预约信息 -->
        <van-cell-group v-if="record.appointment" inset class="info-group">
          <template #title><div class="group-title"><van-icon name="hospital-o" /> 预约信息</div></template>
          <van-cell title="就诊医院" :value="record.appointment.hospitalName" />
          <van-cell title="医院地址" :value="record.appointment.hospitalAddress" />
          <van-cell title="就诊科室" :value="record.appointment.department" />
          <van-cell title="预约时间" :value="formatDateTime(record.appointment.appointmentTime)" />
        </van-cell-group>

        <!-- 患者信息 -->
        <van-cell-group v-if="record.appointment" inset class="info-group">
          <template #title><div class="group-title"><van-icon name="user-o" /> 患者信息</div></template>
          <van-cell title="患者姓名" :value="record.appointment.patientName" />
          <van-cell title="联系电话" :value="record.appointment.patientPhone" />
          <van-cell title="年龄" :value="record.appointment.patientAge + '岁'" />
          <van-cell title="性别" :value="record.appointment.patientGender === 'male' ? '男' : '女'" />
          <van-cell v-if="record.appointment.medicalCondition" title="病情描述" :label="record.appointment.medicalCondition" />
          <van-cell v-if="record.appointment.specialRequirements" title="特殊需求" :label="record.appointment.specialRequirements" />
        </van-cell-group>

        <!-- 陪诊员信息 -->
        <van-cell-group v-if="record.companion" inset class="info-group">
          <template #title><div class="group-title"><van-icon name="friends-o" /> 陪诊员信息</div></template>
          <van-cell title="姓名" :value="record.companion.name" />
          <van-cell title="联系电话" :value="record.companion.phone" />
          <van-cell title="性别" :value="record.companion.gender === 'male' ? '男' : '女'" />
          <van-cell title="年龄" :value="record.companion.age + '岁'" />
          <van-cell v-if="record.companion.experience" title="工作经验" :value="record.companion.experience + '年'" />
          <van-cell v-if="record.companion.rating" title="评分">
            <template #value><van-rate v-model="record.companion.rating" readonly size="14" /><span class="rating-text">{{ record.companion.rating }}</span></template>
          </van-cell>
        </van-cell-group>

        <!-- 评价信息 -->
        <van-cell-group v-if="record.rating" inset class="info-group">
          <template #title><div class="group-title"><van-icon name="star-o" /> 我的评价</div></template>
          <van-cell title="评分"><template #value><van-rate v-model="record.rating" readonly /></template></van-cell>
          <van-cell v-if="record.comment" title="评价内容" :label="record.comment" />
        </van-cell-group>

        <!-- 评价表单 -->
        <div v-if="showRateForm" class="rate-section">
          <van-cell-group inset class="info-group">
            <template #title><div class="group-title"><van-icon name="edit" /> 服务评价</div></template>
            <van-cell title="评分"><template #value><van-rate v-model="rateForm.rating" /></template></van-cell>
            <van-field v-model="rateForm.comment" type="textarea" placeholder="请输入评价内容（选填）" rows="3" maxlength="200" show-word-limit />
          </van-cell-group>
        </div>

        <div class="bottom-placeholder"></div>
      </div>
    </van-skeleton>

    <!-- 底部操作栏 -->
    <div v-if="record && !loading" class="action-bar">
      <van-button v-if="record.status === 'pending'" type="primary" size="large" round block @click="handlePay">立即支付 ¥{{ record.amount }}</van-button>
      <van-button v-if="showRateForm" type="primary" size="large" round block @click="submitRate">提交评价</van-button>
      <van-button v-if="record.status === 'pending'" plain size="large" round block @click="handleCancel" style="margin-top: 10px">取消支付</van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { paymentRecordApi } from '../api/payment-record'
import type { PaymentRecord } from '../types'

const router = useRouter()
const route = useRoute()
const record = ref<PaymentRecord | null>(null)
const loading = ref(true)
const rateForm = ref({ rating: 5, comment: '' })

const showRateForm = computed(() => route.query.action === 'rate' && record.value?.status === 'completed' && !record.value?.rating)

const loadDetail = async () => {
  try {
    const id = route.params.id as string
    const response = await paymentRecordApi.getDetail(id)
    if (response.success) record.value = response.data
  } catch (error) { console.error('加载支付记录详情失败:', error); showToast('加载失败') } finally { loading.value = false }
}

const handlePay = async () => {
  try {
    const toast = showToast({ type: 'loading', message: '正在发起支付...', forbidClick: true, duration: 0 })
    const response = await paymentRecordApi.pay(record.value!.id)
    toast.close()
    if (response.success) { showToast({ type: 'success', message: '支付成功' }); setTimeout(() => loadDetail(), 1000) }
  } catch (error: any) { console.error('支付失败:', error); showToast({ type: 'fail', message: error.message || '支付失败' }) }
}

const handleCancel = async () => {
  try {
    await showConfirmDialog({ title: '取消支付', message: '确定要取消这条支付记录吗？' })
    const toast = showToast({ type: 'loading', message: '正在取消...', forbidClick: true, duration: 0 })
    await paymentRecordApi.updateStatus(record.value!.id, 'cancelled')
    toast.close()
    showToast({ type: 'success', message: '已取消' })
    setTimeout(() => loadDetail(), 1000)
  } catch (error: any) { if (error !== 'cancel') { console.error('取消失败:', error); showToast({ type: 'fail', message: '取消失败' }) } }
}

const submitRate = async () => {
  try {
    if (!rateForm.value.rating) { showToast('请选择评分'); return }
    const toast = showToast({ type: 'loading', message: '正在提交...', forbidClick: true, duration: 0 })
    await paymentRecordApi.rate(record.value!.id, rateForm.value)
    toast.close()
    showToast({ type: 'success', message: '评价成功' })
    setTimeout(() => router.back(), 1000)
  } catch (error) { console.error('提交评价失败:', error); showToast({ type: 'fail', message: '提交失败' }) }
}

const formatDate = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const getStatusIcon = (status: string) => ({ pending: 'clock-o', paid: 'checked', in_progress: 'play-circle-o', completed: 'passed', cancelled: 'cross', rated: 'star' }[status] || 'info-o')
const getStatusText = (status: string) => ({ pending: '待支付', paid: '已支付', in_progress: '进行中', completed: '已完成', cancelled: '已取消', rated: '已评价' }[status] || status)

onMounted(() => { loadDetail() })
</script>

<style scoped>
.payment-record-detail-page { background: var(--bg-primary); min-height: 100vh; padding-bottom: 100px; }
.detail-content { padding: 12px 0; }

.status-card { background: var(--primary-gradient); margin: 0; padding: 24px 16px; border-radius: 0; color: white; box-shadow: var(--shadow-primary); }
.status-icon { width: 56px; height: 56px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-size: 28px; }
.status-text { text-align: center; font-size: 18px; font-weight: 600; margin-bottom: 16px; }
.amount-display { text-align: center; margin-bottom: 20px; }
.amount-display .currency { font-size: 20px; font-weight: 500; }
.amount-display .amount { font-size: 40px; font-weight: 700; }

.price-breakdown { background: rgba(255,255,255,0.15); border-radius: var(--radius-md); padding: 14px 16px; margin-bottom: 20px; }
.breakdown-title { font-size: 13px; opacity: 0.9; margin-bottom: 10px; font-weight: 500; }
.breakdown-list { display: flex; flex-direction: column; gap: 8px; }
.breakdown-item { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
.breakdown-item .item-name { opacity: 0.85; }
.breakdown-item .item-amount { font-weight: 500; }

.record-meta { display: flex; gap: 20px; }
.meta-item { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.meta-item .label { font-size: 12px; opacity: 0.8; }
.meta-item .value { font-size: 13px; font-weight: 500; word-break: break-all; }

.info-group { margin: 0 !important; border-radius: 0 !important; box-shadow: none !important; border-bottom: 8px solid var(--bg-primary); }
.group-title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; color: var(--text-primary); padding: 8px 0; }
.group-title .van-icon { font-size: 18px; color: var(--primary-color); }

:deep(.van-cell) { padding: 14px 16px !important; }
:deep(.van-cell__title) { color: var(--text-secondary) !important; font-size: 14px !important; }
:deep(.van-cell__value) { color: var(--text-primary) !important; font-size: 14px !important; }
:deep(.van-cell__label) { margin-top: 8px !important; color: var(--text-secondary) !important; font-size: 13px !important; line-height: 1.6 !important; }

.rating-text { margin-left: 8px; color: var(--warning-color); font-weight: 600; font-size: 14px; }
.rate-section { margin-top: 12px; }
:deep(.rate-section .van-field__control) { background: var(--bg-tertiary); padding: 12px; border-radius: var(--radius-md); }

.bottom-placeholder { height: 20px; }
.action-bar { position: fixed; bottom: 0; left: 0; right: 0; padding: 12px 12px calc(12px + env(safe-area-inset-bottom)); background: white; box-shadow: 0 -4px 16px rgba(0,0,0,0.08); z-index: 100; }
.action-bar .van-button { height: 52px !important; font-size: 17px !important; font-weight: 600 !important; }
</style>
