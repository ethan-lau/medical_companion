<template>
  <div class="appointments-page">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-primary">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="mini-stat-info">
              <span class="mini-stat-value">{{ totalAppointments }}</span>
              <span class="mini-stat-label">总预约</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-warning">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="mini-stat-info">
              <span class="mini-stat-value">{{ pendingCount }}</span>
              <span class="mini-stat-label">待分配</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="mini-stat-info">
              <span class="mini-stat-value">{{ inProgressCount }}</span>
              <span class="mini-stat-label">进行中</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-info">
              <el-icon><Finished /></el-icon>
            </div>
            <div class="mini-stat-info">
              <span class="mini-stat-value">{{ completedCount }}</span>
              <span class="mini-stat-label">已完成</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索筛选 -->
    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待分配" value="pending" />
            <el-option label="已分配" value="assigned" />
            <el-option label="进行中" value="in_progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span class="card-title">预约列表</span>
            <el-tag type="info" size="small">共 {{ total }} 条</el-tag>
          </div>
        </div>
      </template>

      <el-table :data="paginatedData" stripe v-loading="loading" row-key="id">
        <el-table-column prop="patientName" label="患者姓名" width="150" />
        <el-table-column prop="patientPhone" label="联系电话" width="180" />
        <el-table-column prop="hospitalName" label="医院" min-width="180" show-overflow-tooltip />
        <el-table-column prop="department" label="科室" width="120" />
        <el-table-column label="就诊时间" width="160">
          <template #default="scope">
            {{ formatDateTime(scope.row.appointmentTime) }}
          </template>
        </el-table-column>
        <el-table-column label="陪诊员" width="100">
          <template #default="scope">
            {{ scope.row.companion?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" effect="light">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="showDetail(scope.row)">
              查看详情
            </el-button>
            <el-button 
              v-if="scope.row.status === 'pending'" 
              type="success" 
              link 
              size="small" 
              @click="showAssign(scope.row)"
            >
              分配陪诊员
            </el-button>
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
    <el-dialog v-model="detailVisible" title="预约详情" width="700px" destroy-on-close>
      <div class="detail-content" v-if="currentRow">
        <div class="detail-header">
          <div class="status-badge" :class="currentRow.status">
            {{ getStatusText(currentRow.status) }}
          </div>
          <div class="patient-name-large">{{ currentRow.patientName }}</div>
        </div>
        
        <el-descriptions :column="2" border>
          <el-descriptions-item label="患者姓名">{{ currentRow.patientName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentRow.patientPhone }}</el-descriptions-item>
          <el-descriptions-item label="患者年龄">{{ currentRow.patientAge || '-' }} 岁</el-descriptions-item>
          <el-descriptions-item label="患者性别">{{ currentRow.patientGender || '-' }}</el-descriptions-item>
          <el-descriptions-item label="就诊医院" :span="2">{{ currentRow.hospitalName }}</el-descriptions-item>
          <el-descriptions-item label="医院地址" :span="2">{{ currentRow.hospitalAddress || '-' }}</el-descriptions-item>
          <el-descriptions-item label="就诊科室">{{ currentRow.department }}</el-descriptions-item>
          <el-descriptions-item label="就诊时间">{{ formatDateTime(currentRow.appointmentTime) }}</el-descriptions-item>
          <el-descriptions-item label="病情描述" :span="2">{{ currentRow.medicalCondition || '无' }}</el-descriptions-item>
          <el-descriptions-item label="特殊需求" :span="2">{{ currentRow.specialRequirements || '无' }}</el-descriptions-item>
          <el-descriptions-item label="陪诊员">{{ currentRow.companion?.name || '未分配' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(currentRow.createdAt) }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button v-if="currentRow?.status === 'pending'" type="primary" @click="showAssignFromDetail">
          分配陪诊员
        </el-button>
      </template>
    </el-dialog>

    <!-- 分配陪诊员对话框 -->
    <el-dialog v-model="assignVisible" title="分配陪诊员" width="600px" destroy-on-close>
      <div class="assign-info" v-if="assignRow">
        <el-alert type="info" :closable="false" show-icon>
          <template #title>
            正在为 <strong>{{ assignRow.patientName }}</strong> 的预约分配陪诊员
          </template>
        </el-alert>
      </div>
      
      <div class="companion-select-list" v-loading="loadingCompanions">
        <div 
          v-for="c in availableCompanions" 
          :key="c.id" 
          class="companion-select-item" 
          :class="{ selected: selectedCompanionId === c.id }" 
          @click="selectedCompanionId = c.id"
        >
          <el-avatar :size="48" class="companion-avatar">{{ c.name?.charAt(0) }}</el-avatar>
          <div class="companion-info">
            <div class="companion-name">
              {{ c.name }}
              <el-tag size="small" :type="c.gender === '女' || c.gender === 'female' ? 'danger' : 'primary'">
                {{ c.gender === 'female' ? '女' : c.gender === 'male' ? '男' : c.gender }}
              </el-tag>
            </div>
            <div class="companion-meta">
              <span>{{ c.experience || '经验丰富' }}</span>
              <span>{{ c.phone }}</span>
            </div>
          </div>
          <el-icon v-if="selectedCompanionId === c.id" class="check-icon"><CircleCheckFilled /></el-icon>
        </div>
        <el-empty v-if="!loadingCompanions && availableCompanions.length === 0" description="暂无空闲陪诊员" />
      </div>
      
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAssign" :loading="assigning" :disabled="!selectedCompanionId">
          确定分配
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Calendar, Clock, CircleCheck, Finished, CircleCheckFilled } from '@element-plus/icons-vue'
import { appointmentApi, type Appointment } from '../api/appointment'
import { companionApi, type Companion } from '../api/companion'

const loading = ref(false)
const loadingCompanions = ref(false)
const appointments = ref<Appointment[]>([])
const availableCompanions = ref<Companion[]>([])

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const detailVisible = ref(false)
const assignVisible = ref(false)
const assigning = ref(false)

const currentRow = ref<Appointment | null>(null)
const assignRow = ref<Appointment | null>(null)
const selectedCompanionId = ref('')

const searchForm = ref({
  status: ''
})

// 统计数据
const totalAppointments = computed(() => appointments.value.length)
const pendingCount = computed(() => appointments.value.filter(a => a.status === 'pending').length)
const inProgressCount = computed(() => appointments.value.filter(a => a.status === 'in_progress' || a.status === 'assigned').length)
const completedCount = computed(() => appointments.value.filter(a => a.status === 'completed').length)

// 分页数据
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return appointments.value.slice(start, end)
})

// 加载预约列表
const loadAppointments = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.value.status) params.status = searchForm.value.status
    
    const response = await appointmentApi.getList(params)
    if (response.success) {
      appointments.value = response.data
      total.value = response.data.length
    }
  } catch (error) {
    console.error('加载预约列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载可用陪诊员
const loadAvailableCompanions = async () => {
  loadingCompanions.value = true
  try {
    const response = await companionApi.getList({ status: 'available' })
    if (response.success) {
      availableCompanions.value = response.data
    }
  } catch (error) {
    console.error('加载陪诊员列表失败:', error)
  } finally {
    loadingCompanions.value = false
  }
}

// 显示详情
const showDetail = (row: Appointment) => {
  console.log('showDetail called', row)
  currentRow.value = row
  detailVisible.value = true
}

// 显示分配弹窗
const showAssign = (row: Appointment) => {
  console.log('showAssign called', row)
  assignRow.value = row
  selectedCompanionId.value = ''
  assignVisible.value = true
  loadAvailableCompanions()
}

// 从详情弹窗打开分配弹窗
const showAssignFromDetail = () => {
  if (currentRow.value) {
    detailVisible.value = false
    showAssign(currentRow.value)
  }
}

// 确认分配
const confirmAssign = async () => {
  if (!selectedCompanionId.value || !assignRow.value) {
    ElMessage.warning('请选择陪诊员')
    return
  }
  
  assigning.value = true
  try {
    await appointmentApi.assign(assignRow.value.id, selectedCompanionId.value)
    ElMessage.success('分配成功')
    assignVisible.value = false
    loadAppointments()
  } catch (error) {
    console.error('分配失败:', error)
    ElMessage.error('分配失败')
  } finally {
    assigning.value = false
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadAppointments()
}

// 重置
const handleReset = () => {
  searchForm.value.status = ''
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

// 状态相关
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    assigned: 'primary',
    in_progress: 'success',
    completed: 'info',
    cancelled: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待分配',
    assigned: '已分配',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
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
  loadAppointments()
})
</script>

<style scoped>
.appointments-page {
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
  font-size: 22px;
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
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

.status-badge.pending { background: #fff1b8; color: #FAAD14; }
.status-badge.assigned { background: #e6f4ff; color: #4F6EF7; }
.status-badge.in_progress { background: #d9f7be; color: #52C41A; }
.status-badge.completed { background: #f4f4f5; color: #909399; }
.status-badge.cancelled { background: #ffccc7; color: #FF4D4F; }

.patient-name-large {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

/* 分配弹窗样式 */
.assign-info {
  margin-bottom: 20px;
}

.companion-select-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.companion-select-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: 2px solid #ebeef5;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.companion-select-item:hover {
  border-color: #4F6EF7;
  background-color: #f5f8ff;
}

.companion-select-item.selected {
  border-color: #4F6EF7;
  background-color: #e6f4ff;
}

.companion-avatar {
  background: linear-gradient(135deg, #52C41A 0%, #389E0D 100%);
  color: #fff;
  font-weight: 500;
}

.companion-info {
  flex: 1;
}

.companion-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
}

.companion-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #909399;
}

.check-icon {
  font-size: 24px;
  color: #4F6EF7;
}

/* 渐变背景 - 使用新主题色 */
.gradient-primary { background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); }
.gradient-success { background: linear-gradient(135deg, #52C41A 0%, #389E0D 100%); }
.gradient-warning { background: linear-gradient(135deg, #FAAD14 0%, #D48806 100%); }
.gradient-info { background: linear-gradient(135deg, #909399 0%, #606266 100%); }
</style>
