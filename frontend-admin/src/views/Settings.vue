<template>
  <div class="settings-page">
    <!-- 页面标题 -->
    <el-card shadow="hover" class="header-card">
      <div class="page-header">
        <div class="header-info">
          <h2>系统设置</h2>
          <p>管理订单价格配置和系统参数</p>
        </div>
      </div>
    </el-card>

    <!-- 价格配置 -->
    <el-card shadow="hover" class="config-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Money /></el-icon>
            <span class="card-title">价格配置</span>
            <el-tag type="info" size="small">订单费用标准</el-tag>
          </div>
          <el-button type="primary" @click="showAddDialog">
            <el-icon><Plus /></el-icon> 添加配置
          </el-button>
        </div>
      </template>

      <el-table :data="pricingConfigs" stripe v-loading="loading">
        <el-table-column prop="name" label="配置名称" width="150" />
        <el-table-column prop="key" label="配置键" width="140">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.key }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ Number(row.value).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="说明" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.enabled"
              @change="handleToggleEnabled(row)"
              :loading="row.updating"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button 
              type="danger" 
              link 
              @click="handleDelete(row)"
              :disabled="isDefaultConfig(row.key)"
            >
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 价格计算器 -->
    <el-card shadow="hover" class="calculator-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="header-icon"><Coin /></el-icon>
            <span class="card-title">价格计算器</span>
            <el-tag type="success" size="small">预览订单价格</el-tag>
          </div>
        </div>
      </template>

      <el-row :gutter="24">
        <el-col :span="12">
          <div class="calc-options">
            <h4>选择服务选项</h4>
            <el-checkbox v-model="calcOptions.isUrgent" @change="calculatePrice">加急服务（24小时内）</el-checkbox>
            <el-checkbox v-model="calcOptions.isNightTime" @change="calculatePrice">夜间服务（18:00-08:00）</el-checkbox>
            <el-checkbox v-model="calcOptions.isWeekend" @change="calculatePrice">周末/节假日服务</el-checkbox>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="calc-result">
            <h4>价格明细</h4>
            <div class="breakdown" v-if="priceBreakdown.length">
              <div class="breakdown-item" v-for="item in priceBreakdown" :key="item.name">
                <span>{{ item.name }}</span>
                <span>¥{{ item.amount.toFixed(2) }}</span>
              </div>
              <el-divider />
              <div class="breakdown-total">
                <span>合计</span>
                <span class="total-amount">¥{{ totalPrice.toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="isEditing ? '编辑价格配置' : '添加价格配置'"
      width="500px"
    >
      <el-form :model="editForm" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="配置键" prop="key" v-if="!isEditing">
          <el-input v-model="editForm.key" placeholder="如: extra_fee" />
        </el-form-item>
        <el-form-item label="配置名称" prop="name">
          <el-input v-model="editForm.name" placeholder="如: 额外服务费" />
        </el-form-item>
        <el-form-item label="金额" prop="value">
          <el-input-number 
            v-model="editForm.value" 
            :min="0" 
            :precision="2"
            :step="10"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="说明" prop="description">
          <el-input 
            v-model="editForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="配置说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { Money, Plus, Edit, Delete, Coin } from '@element-plus/icons-vue'
import { pricingApi, type PricingConfig } from '../api/pricing'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const pricingConfigs = ref<(PricingConfig & { updating?: boolean })[]>([])
const formRef = ref<FormInstance>()

const defaultKeys = ['base_price', 'urgent_fee', 'night_fee', 'weekend_fee']

const editForm = ref({
  id: '',
  key: '',
  name: '',
  value: 0,
  description: ''
})

const formRules: FormRules = {
  key: [{ required: true, message: '请输入配置键', trigger: 'blur' }],
  name: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  value: [{ required: true, message: '请输入金额', trigger: 'blur' }]
}

// 价格计算器
const calcOptions = ref({
  isUrgent: false,
  isNightTime: false,
  isWeekend: false
})
const priceBreakdown = ref<{ name: string; amount: number }[]>([])
const totalPrice = ref(0)

const isDefaultConfig = (key: string) => defaultKeys.includes(key)

const fetchConfigs = async () => {
  loading.value = true
  try {
    const res = await pricingApi.getList()
    if (res.success) {
      pricingConfigs.value = res.data
    }
  } catch (error) {
    ElMessage.error('获取配置失败')
  } finally {
    loading.value = false
  }
}

const calculatePrice = async () => {
  try {
    const res = await pricingApi.calculate(calcOptions.value)
    if (res.success) {
      priceBreakdown.value = res.data.breakdown
      totalPrice.value = res.data.total
    }
  } catch (error) {
    console.error('Calculate price failed', error)
  }
}

const showAddDialog = () => {
  isEditing.value = false
  editForm.value = { id: '', key: '', name: '', value: 0, description: '' }
  dialogVisible.value = true
}

const handleEdit = (row: PricingConfig) => {
  isEditing.value = true
  editForm.value = {
    id: row.id,
    key: row.key,
    name: row.name,
    value: Number(row.value),
    description: row.description || ''
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    saving.value = true
    try {
      if (isEditing.value) {
        const res = await pricingApi.update(editForm.value.id, {
          name: editForm.value.name,
          value: editForm.value.value,
          description: editForm.value.description
        })
        if (res.success) {
          ElMessage.success('更新成功')
          dialogVisible.value = false
          fetchConfigs()
          calculatePrice()
        }
      } else {
        const res = await pricingApi.create(editForm.value)
        if (res.success) {
          ElMessage.success('创建成功')
          dialogVisible.value = false
          fetchConfigs()
        }
      }
    } catch (error: any) {
      ElMessage.error(error.response?.data?.message || '操作失败')
    } finally {
      saving.value = false
    }
  })
}

const handleToggleEnabled = async (row: PricingConfig & { updating?: boolean }) => {
  row.updating = true
  try {
    const res = await pricingApi.update(row.id, { enabled: row.enabled })
    if (res.success) {
      ElMessage.success(row.enabled ? '已启用' : '已禁用')
      calculatePrice()
    }
  } catch (error) {
    row.enabled = !row.enabled
    ElMessage.error('操作失败')
  } finally {
    row.updating = false
  }
}

const handleDelete = async (row: PricingConfig) => {
  try {
    await ElMessageBox.confirm('确定要删除此配置吗？', '删除确认', {
      type: 'warning'
    })
    
    const res = await pricingApi.delete(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      fetchConfigs()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '删除失败')
    }
  }
}

onMounted(() => {
  fetchConfigs()
  calculatePrice()
})
</script>

<style scoped>
.settings-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.header-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-info h2 {
  margin: 0;
  color: #fff;
  font-size: 24px;
}

.header-info p {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon {
  font-size: 20px;
  color: #4F6EF7;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1F2937;
}

.amount {
  font-weight: 600;
  color: #10B981;
  font-size: 15px;
}

.calc-options {
  padding: 16px;
  background: #F9FAFB;
  border-radius: 8px;
}

.calc-options h4 {
  margin: 0 0 16px;
  color: #374151;
}

.calc-options .el-checkbox {
  display: block;
  margin: 12px 0;
}

.calc-result {
  padding: 16px;
  background: #F0FDF4;
  border-radius: 8px;
}

.calc-result h4 {
  margin: 0 0 16px;
  color: #374151;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  color: #6B7280;
}

.breakdown-total {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-weight: 600;
}

.total-amount {
  font-size: 20px;
  color: #10B981;
}
</style>
