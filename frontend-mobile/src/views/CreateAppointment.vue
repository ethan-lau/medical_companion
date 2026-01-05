<template>
  <div class="create-appointment-page">
    <van-nav-bar title="创建预约" left-arrow @click-left="router.back()" fixed placeholder />

    <div class="form-header">
      <div class="header-icon">📋</div>
      <h3>填写预约信息</h3>
      <p>请准确填写以下信息，以便我们为您提供更好的服务</p>
    </div>

    <van-form @submit="onSubmit">
      <van-cell-group inset class="form-group">
        <div class="group-title"><van-icon name="user-o" /> 患者信息</div>
        <van-field v-model="form.patientName" name="patientName" label="患者姓名" placeholder="请输入患者姓名" :rules="[{ required: true, message: '请输入患者姓名' }]" />
        <van-field v-model="form.patientPhone" name="patientPhone" label="联系电话" type="tel" placeholder="请输入联系电话" :rules="[{ required: true, message: '请输入联系电话' }, { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }]" />
        <van-field v-model="form.patientIdCard" name="patientIdCard" label="身份证号" placeholder="请输入身份证号" :rules="[{ required: true, message: '请输入身份证号' }, { pattern: /^\d{17}[\dXx]$/, message: '请输入正确的身份证号' }]" />
      </van-cell-group>

      <van-cell-group inset class="form-group">
        <div class="group-title"><van-icon name="hospital-o" /> 就诊信息</div>
        <van-field v-model="form.hospital" name="hospital" label="就诊医院" placeholder="请输入就诊医院" :rules="[{ required: true, message: '请输入就诊医院' }]" />
        <van-field v-model="form.department" name="department" label="就诊科室" placeholder="请输入就诊科室" :rules="[{ required: true, message: '请输入就诊科室' }]" />
        <van-field v-model="form.appointmentDate" name="appointmentDate" label="就诊日期" placeholder="请选择就诊日期" readonly is-link @click="showDatePicker = true" :rules="[{ required: true, message: '请选择就诊日期' }]" />
        <van-field v-model="form.appointmentTime" name="appointmentTime" label="就诊时间" placeholder="请选择就诊时间" readonly is-link @click="showTimePicker = true" :rules="[{ required: true, message: '请选择就诊时间' }]" />
        <van-field v-model="form.serviceType" name="serviceType" label="服务类型" placeholder="请选择服务类型" readonly is-link @click="showServicePicker = true" :rules="[{ required: true, message: '请选择服务类型' }]" />
      </van-cell-group>

      <van-cell-group inset class="form-group">
        <div class="group-title"><van-icon name="edit" /> 特殊需求（选填）</div>
        <van-field v-model="form.specialRequirements" name="specialRequirements" type="textarea" placeholder="请输入特殊需求，如轮椅、翻译等" rows="3" maxlength="200" show-word-limit />
      </van-cell-group>

      <div class="submit-section">
        <van-button round block type="primary" native-type="submit" :loading="submitting" size="large">提交预约</van-button>
        <p class="submit-tip">提交后我们将尽快为您安排陪诊员</p>
      </div>
    </van-form>

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker v-model="currentDate" title="选择日期" :min-date="minDate" @confirm="onDateConfirm" @cancel="showDatePicker = false" />
    </van-popup>

    <van-popup v-model:show="showTimePicker" position="bottom" round>
      <van-time-picker v-model="currentTime" title="选择时间" @confirm="onTimeConfirm" @cancel="showTimePicker = false" />
    </van-popup>

    <van-popup v-model:show="showServicePicker" position="bottom" round>
      <van-picker :columns="serviceTypes" @confirm="onServiceConfirm" @cancel="showServicePicker = false" />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import { appointmentApi } from '../api/appointment'
import type { CreateAppointmentParams } from '../types'

const router = useRouter()
const route = useRoute()

const form = ref<CreateAppointmentParams>({ patientName: '', patientPhone: '', patientIdCard: '', hospital: '', department: '', appointmentDate: '', appointmentTime: '', serviceType: '', specialRequirements: '' })
const submitting = ref(false)
const showDatePicker = ref(false)
const showTimePicker = ref(false)
const showServicePicker = ref(false)
const minDate = new Date()
const currentDate = ref(['2024', '01', '01'])
const currentTime = ref(['09', '00'])
const serviceTypes = [{ text: '门诊陪诊', value: '门诊陪诊' }, { text: '检查陪同', value: '检查陪同' }, { text: '取药代办', value: '取药代办' }, { text: '住院陪护', value: '住院陪护' }, { text: '报告代取', value: '报告代取' }]

onMounted(() => { const serviceType = route.query.serviceType as string; if (serviceType) form.value.serviceType = serviceType })

const onDateConfirm = ({ selectedValues }: any) => { form.value.appointmentDate = selectedValues.join('-'); showDatePicker.value = false }
const onTimeConfirm = ({ selectedValues }: any) => { form.value.appointmentTime = selectedValues.join(':'); showTimePicker.value = false }
const onServiceConfirm = ({ selectedOptions }: any) => { form.value.serviceType = selectedOptions[0].value; showServicePicker.value = false }

const onSubmit = async () => {
  if (!form.value.patientName || !form.value.patientPhone || !form.value.patientIdCard || !form.value.hospital || !form.value.department || !form.value.appointmentDate || !form.value.appointmentTime || !form.value.serviceType) {
    showToast('请填写所有必填项'); return
  }
  submitting.value = true
  try {
    const appointmentData = { hospitalName: form.value.hospital, hospitalAddress: form.value.hospital, department: form.value.department, appointmentTime: `${form.value.appointmentDate} ${form.value.appointmentTime}`, patientName: form.value.patientName, patientPhone: form.value.patientPhone, patientAge: 30, patientGender: '未知', medicalCondition: form.value.serviceType, specialRequirements: form.value.specialRequirements || '' }
    const response = await appointmentApi.create(appointmentData as any)
    if (response.success) { showToast({ type: 'success', message: '预约创建成功' }); router.back() }
  } catch (error) { console.error('创建预约失败:', error); showToast('创建预约失败，请重试') } finally { submitting.value = false }
}
</script>

<style scoped>
.create-appointment-page { background: var(--bg-primary); min-height: 100vh; padding-bottom: 40px; }

.form-header { text-align: center; padding: 24px 20px; background: white; margin-bottom: 12px; }
.header-icon { font-size: 48px; margin-bottom: 12px; }
.form-header h3 { font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; }
.form-header p { font-size: 13px; color: var(--text-tertiary); }

.form-group { margin-bottom: 8px !important; border-radius: 0 !important; }
.group-title { display: flex; align-items: center; gap: 8px; padding: 16px 16px 8px; font-size: 15px; font-weight: 600; color: var(--text-primary); }
.group-title .van-icon { font-size: 18px; color: var(--primary-color); }

:deep(.van-field__label) { width: 80px !important; color: var(--text-secondary) !important; font-size: 15px !important; }
:deep(.van-field__control) { font-size: 15px !important; }
:deep(.van-field__control--custom) { min-height: 80px; }

.submit-section { padding: 30px 16px; }
:deep(.submit-section .van-button) { height: 52px !important; font-size: 17px !important; font-weight: 600 !important; }
.submit-tip { text-align: center; font-size: 12px; color: var(--text-tertiary); margin-top: 12px; }
</style>
