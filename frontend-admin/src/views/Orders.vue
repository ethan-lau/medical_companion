<template>
  <div class="payment-records-page">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-primary"><el-icon><Document /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ totalRecords }}</span><span class="mini-stat-label">总记录</span></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-success"><el-icon><CircleCheck /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ completedRecords }}</span><span class="mini-stat-label">已完成</span></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-warning"><el-icon><Money /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">¥{{ totalRevenue }}</span><span class="mini-stat-label">总收入</span></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-danger"><el-icon><Star /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ avgRating }}</span><span class="mini-stat-label">平均评分</span></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索筛选 -->
    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="记录号">
          <el-input v-model="searchForm.recordId" placeholder="请输入记录号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="待支付" value="pending" />
            <el-option label="已支付" value="paid" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="已评价" value="rated" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch"><el-icon><Search /></el-icon> 查询</el-button>
          <el-button @click="handleReset"><el-icon><Refresh /></el-icon> 重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span class="card-title">支付记录列表</span>
            <el-tag type="info" size="small">共 {{ total }} 条</el-tag>
          </div>
          <el-button type="success" @click="handleExport"><el-icon><Download /></el-icon> 导出</el-button>
        </div>
      </template>

      <el-table :data="paginatedData" stripe v-loading="loading" row-key="id">
        <el-table-column prop="recordNo" label="记录号" width="220">
          <template #default="{ row }">
            {{ row.recordNo || row.id?.slice(0, 12) + '...' }}
          </template>
        </el-table-column>
        <el-table-column label="医院" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.appointment?.hospitalName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="陪诊员" width="100">
          <template #default="{ row }">
            {{ row.companion?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="金额" width="100" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ formatAmount(row.amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="light">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评分" width="80" align="center">
          <template #default="{ row }">
            <span v-if="row.rating" class="rating-score">{{ Number(row.rating).toFixed(1) }}</span>
            <span v-else class="no-data">-</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="showDetail(scope.row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="支付记录详情" width="700px" destroy-on-close>
      <div class="detail-content" v-if="currentRow">
        <div class="detail-header">
          <div class="record-status-badge" :class="currentRow.status">{{ getStatusText(currentRow.status) }}</div>
          <div class="record-amount">¥{{ formatAmount(currentRow.amount) }}</div>
        </div>
        
        <!-- 费用明细 -->
        <div class="price-breakdown" v-if="currentRow.priceBreakdown && currentRow.priceBreakdown.length">
          <h4><el-icon><Wallet /></el-icon> 费用明细</h4>
          <div class="breakdown-list">
            <div class="breakdown-item" v-for="item in currentRow.priceBreakdown" :key="item.name">
              <span class="item-name">{{ item.name }}</span>
              <span class="item-amount">¥{{ formatAmount(item.amount) }}</span>
            </div>
            <el-divider />
            <div class="breakdown-item total">
              <span class="item-name">合计</span>
              <span class="item-amount">¥{{ formatAmount(currentRow.amount) }}</span>
            </div>
          </div>
        </div>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="记录号" :span="2">{{ currentRow.recordNo || currentRow.id }}</el-descriptions-item>
          <el-descriptions-item label="就诊医院" :span="2">{{ currentRow.appointment?.hospitalName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="就诊科室">{{ currentRow.appointment?.department || '-' }}</el-descriptions-item>
          <el-descriptions-item label="陪诊员">{{ currentRow.companion?.name || '未分配' }}</el-descriptions-item>
          <el-descriptions-item label="患者姓名">{{ currentRow.appointment?.patientName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="患者电话">{{ currentRow.appointment?.patientPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(currentRow.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="支付状态">
            <el-tag :type="getStatusType(currentRow.status)">{{ getStatusText(currentRow.status) }}</el-tag>
          </el-descriptions-item>
        </el-descriptions>
        <div v-if="currentRow.rating" class="rating-section">
          <h4>用户评价</h4>
          <div class="rating-display">
            <el-rate :model-value="Number(currentRow.rating)" disabled />
            <span class="rating-text">{{ Number(currentRow.rating).toFixed(1) }}分</span>
          </div>
          <div class="comment" v-if="currentRow.comment">{{ currentRow.comment }}</div>
        </div>
      </div>
      <template #footer><el-button @click="detailVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download, Document, CircleCheck, Money, Star, Wallet } from '@element-plus/icons-vue'
import { paymentRecordApi, type PaymentRecord } from '../api/payment-record'

const loading = ref(false)
const allRecords = ref<PaymentRecord[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const detailVisible = ref(false)
const currentRow = ref<PaymentRecord | null>(null)

const searchForm = ref({ recordId: '', status: '' })

// 统计数据
const totalRecords = computed(() => allRecords.value.length)
const completedRecords = computed(() => allRecords.value.filter(r => r.status === 'completed' || r.status === 'rated').length)
const totalRevenue = computed(() => {
  return allRecords.value.reduce((sum, r) => sum + (Number(r.amount) || 0), 0).toFixed(0)
})
const avgRating = computed(() => {
  const rated = allRecords.value.filter(r => r.rating)
  if (rated.length === 0) return '5.0'
  const sum = rated.reduce((s, r) => s + (Number(r.rating) || 0), 0)
  return (sum / rated.length).toFixed(1)
})

// 分页数据
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allRecords.value.slice(start, end)
})

// 格式化金额
const formatAmount = (amount: any) => {
  const num = Number(amount)
  return isNaN(num) ? '0.00' : num.toFixed(2)
}

// 加载支付记录列表
const loadRecords = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.value.status) params.status = searchForm.value.status
    
    const response = await paymentRecordApi.getList(params)
    if (response.success) {
      allRecords.value = response.data
      total.value = response.data.length
    }
  } catch (error) {
    console.error('加载支付记录列表失败:', error)
    ElMessage.error('加载支付记录列表失败')
  } finally {
    loading.value = false
  }
}

// 显示详情
const showDetail = (row: PaymentRecord) => {
  currentRow.value = row
  detailVisible.value = true
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadRecords()
}

// 重置
const handleReset = () => {
  searchForm.value = { recordId: '', status: '' }
  handleSearch()
}

// 分页
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

// 导出
const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

// 状态相关
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    paid: 'primary',
    in_progress: 'success',
    completed: 'info',
    cancelled: 'danger',
    rated: ''
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消',
    rated: '已评价'
  }
  return map[status] || status
}

// 格式化时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadRecords()
})
</script>

<style scoped>
.payment-records-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-row {
  margin-bottom: 0;
}

.mini-stat-card {
  cursor: default;
}

.mini-stat {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mini-stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
}

.mini-stat-info {
  display: flex;
  flex-direction: column;
}

.mini-stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

.mini-stat-label {
  font-size: 12px;
  color: #909399;
}

.search-card {
  padding: 8px 0;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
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

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.no-data {
  color: #c0c4cc;
  font-size: 13px;
}

.amount {
  font-size: 15px;
  font-weight: 600;
  color: #FF4D4F;
}

.rating-score {
  font-size: 14px;
  font-weight: 600;
  color: #FAAD14;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 详情弹窗样式 */
.detail-content {
  padding: 10px 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.record-status-badge {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

.record-status-badge.pending { background: #fff1b8; color: #FAAD14; }
.record-status-badge.paid { background: #e6f4ff; color: #4F6EF7; }
.record-status-badge.in_progress { background: #d9f7be; color: #52C41A; }
.record-status-badge.completed { background: #f4f4f5; color: #909399; }
.record-status-badge.cancelled { background: #ffccc7; color: #FF4D4F; }
.record-status-badge.rated { background: #f4f4f5; color: #606266; }

.record-amount {
  font-size: 28px;
  font-weight: 700;
  color: #FF4D4F;
}

.rating-section {
  margin-top: 20px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}

.rating-section h4 {
  margin: 0 0 12px;
  font-size: 14px;
  color: #606266;
}

.rating-display {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.rating-text {
  font-size: 18px;
  font-weight: 600;
  color: #FAAD14;
}

.comment {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  padding: 10px;
  background: #fff;
  border-radius: 6px;
}

/* 费用明细样式 */
.price-breakdown {
  margin-bottom: 20px;
  padding: 16px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: 8px;
  border: 1px solid #bae6fd;
}

.price-breakdown h4 {
  margin: 0 0 12px;
  font-size: 14px;
  color: #0369a1;
  display: flex;
  align-items: center;
  gap: 6px;
}

.breakdown-list {
  background: #fff;
  border-radius: 6px;
  padding: 12px 16px;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
}

.breakdown-item .item-name {
  color: #606266;
}

.breakdown-item .item-amount {
  color: #303133;
  font-weight: 500;
}

.breakdown-item.total {
  padding-top: 12px;
}

.breakdown-item.total .item-name {
  font-weight: 600;
  color: #303133;
}

.breakdown-item.total .item-amount {
  font-size: 18px;
  font-weight: 700;
  color: #FF4D4F;
}

.price-breakdown .el-divider {
  margin: 8px 0;
}

/* 渐变背景 */
.gradient-primary { background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); }
.gradient-success { background: linear-gradient(135deg, #52C41A 0%, #389E0D 100%); }
.gradient-warning { background: linear-gradient(135deg, #FAAD14 0%, #D48806 100%); }
.gradient-danger { background: linear-gradient(135deg, #FF4D4F 0%, #CF1322 100%); }
</style>
