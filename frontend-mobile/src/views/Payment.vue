<template>
  <div class="payment-page">
    <van-nav-bar
      title="支付"
      left-arrow
      @click-left="router.back()"
      fixed
      placeholder
    />

    <div class="payment-content">
      <div class="amount-section">
        <p class="label">支付金额</p>
        <p class="amount">¥{{ amount }}</p>
      </div>

      <van-cell-group inset title="支付方式">
        <van-radio-group v-model="paymentMethod">
          <van-cell clickable @click="paymentMethod = 'wechat'">
            <template #title>
              <div class="payment-method">
                <van-icon name="wechat-pay" color="#09bb07" size="24" />
                <span>微信支付</span>
              </div>
            </template>
            <template #right-icon>
              <van-radio name="wechat" />
            </template>
          </van-cell>
        </van-radio-group>
      </van-cell-group>

      <div class="action-section">
        <van-button
          type="primary"
          block
          round
          size="large"
          @click="handlePay"
          :loading="paying"
        >
          确认支付
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { paymentRecordApi } from '../api/payment-record'

const router = useRouter()
const route = useRoute()
const amount = ref(0)
const paymentMethod = ref('wechat')
const paying = ref(false)

const loadPaymentRecordInfo = async () => {
  try {
    const paymentRecordId = route.params.paymentRecordId as string
    const response = await paymentRecordApi.getDetail(paymentRecordId)
    
    if (response.success) {
      amount.value = response.data.amount
    }
  } catch (error) {
    console.error('加载支付记录信息失败:', error)
  }
}

const handlePay = async () => {
  paying.value = true
  
  try {
    const paymentRecordId = route.params.paymentRecordId as string
    const response = await paymentRecordApi.pay(paymentRecordId)
    
    if (response.success) {
      showToast('支付成功')
      router.push('/payment-records')
    }
  } catch (error) {
    console.error('支付失败:', error)
    showToast('支付失败')
  } finally {
    paying.value = false
  }
}

onMounted(() => {
  loadPaymentRecordInfo()
})
</script>

<style scoped>
.payment-page {
  min-height: 100vh;
  background: #f7f8fa;
  box-sizing: border-box;
}

.payment-content {
  padding-top: 20px;
}

.amount-section {
  background: white;
  padding: 40px 20px;
  text-align: center;
  margin-bottom: 20px;
}

.amount-section .label {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.amount-section .amount {
  font-size: 48px;
  font-weight: bold;
  color: #ee0a24;
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 10px;
}

.action-section {
  padding: 40px 16px;
}
</style>
