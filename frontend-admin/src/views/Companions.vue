<template>
  <div class="companions-page">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-primary"><el-icon><UserFilled /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ companions.length }}</span><span class="mini-stat-label">总人数</span></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-success"><el-icon><CircleCheck /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ availableCount }}</span><span class="mini-stat-label">空闲</span></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-warning"><el-icon><Clock /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ busyCount }}</span><span class="mini-stat-label">忙碌</span></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover" class="mini-stat-card">
          <div class="mini-stat">
            <div class="mini-stat-icon gradient-info"><el-icon><Remove /></el-icon></div>
            <div class="mini-stat-info"><span class="mini-stat-value">{{ inactiveCount }}</span><span class="mini-stat-label">离线</span></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 主内容区 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span class="card-title">陪诊员列表</span>
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="table"><el-icon><List /></el-icon></el-radio-button>
              <el-radio-button label="card"><el-icon><Grid /></el-icon></el-radio-button>
            </el-radio-group>
          </div>
          <el-button type="primary" @click="handleAdd"><el-icon><Plus /></el-icon> 添加陪诊员</el-button>
        </div>
      </template>

      <!-- 表格视图 -->
      <el-table v-if="viewMode === 'table'" :data="companions" stripe v-loading="loading">
        <el-table-column label="陪诊员" min-width="200">
          <template #default="{ row }">
            <div class="companion-cell">
              <el-avatar :size="44" class="companion-avatar" :class="getAvatarClass(row.gender)">{{ row.name?.charAt(0) }}</el-avatar>
              <div class="companion-detail">
                <span class="companion-name">{{ row.name }}</span>
                <span class="companion-tags">
                  <el-tag size="small" :type="row.gender === '女' ? 'danger' : 'primary'">{{ row.gender }}</el-tag>
                  <el-tag size="small" type="info">{{ row.age }}岁</el-tag>
                </span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" width="140" />
        <el-table-column label="从业经验" width="100" align="center">
          <template #default="{ row }"><el-tag type="warning">{{ row.experience }}年</el-tag></template>
        </el-table-column>
        <el-table-column label="服务数据" width="180">
          <template #default="{ row }">
            <div class="service-stats">
              <span><el-icon><Document /></el-icon> {{ row.orderCount || 0 }}单</span>
              <span><el-icon><Star /></el-icon> {{ row.rating?.toFixed(1) || '5.0' }}分</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }"><el-tag :type="getStatusType(row.status)" effect="light">{{ getStatusText(row.status) }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="handleView(scope.row)">详情</el-button>
            <el-button type="warning" link size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 卡片视图 -->
      <div v-else class="card-view" v-loading="loading">
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="companion in companions" :key="companion.id">
            <div class="companion-card">
              <div class="card-status" :class="companion.status">{{ getStatusText(companion.status) }}</div>
              <div class="card-avatar"><el-avatar :size="64" :class="getAvatarClass(companion.gender)">{{ companion.name?.charAt(0) }}</el-avatar></div>
              <div class="card-name">{{ companion.name }}</div>
              <div class="card-tags">
                <el-tag size="small" :type="companion.gender === '女' ? 'danger' : 'primary'">{{ companion.gender }}</el-tag>
                <el-tag size="small" type="info">{{ companion.age }}岁</el-tag>
                <el-tag size="small" type="warning">{{ companion.experience }}年经验</el-tag>
              </div>
              <div class="card-stats">
                <div class="stat-item"><span class="stat-value">{{ companion.orderCount || 0 }}</span><span class="stat-label">服务单数</span></div>
                <div class="stat-item"><span class="stat-value">{{ companion.rating?.toFixed(1) || '5.0' }}</span><span class="stat-label">评分</span></div>
              </div>
              <div class="card-actions">
                <el-button type="primary" size="small" @click="handleView(companion)">详情</el-button>
                <el-button size="small" @click="handleEdit(companion)">编辑</el-button>
              </div>
            </div>
          </el-col>
        </el-row>
        <el-empty v-if="!loading && companions.length === 0" description="暂无陪诊员数据" />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="陪诊员详情" width="600px" destroy-on-close>
      <div class="view-content" v-if="currentCompanion">
        <div class="view-header">
          <el-avatar :size="80" :class="getAvatarClass(currentCompanion.gender)">{{ currentCompanion.name?.charAt(0) }}</el-avatar>
          <div class="view-info">
            <h3>{{ currentCompanion.name }}</h3>
            <div class="view-tags">
              <el-tag :type="currentCompanion.gender === '女' ? 'danger' : 'primary'">{{ currentCompanion.gender }}</el-tag>
              <el-tag type="info">{{ currentCompanion.age }}岁</el-tag>
              <el-tag :type="getStatusType(currentCompanion.status)">{{ getStatusText(currentCompanion.status) }}</el-tag>
            </div>
          </div>
        </div>
        <el-descriptions :column="2" border class="view-desc">
          <el-descriptions-item label="联系电话">{{ currentCompanion.phone }}</el-descriptions-item>
          <el-descriptions-item label="从业年限">{{ currentCompanion.experience }}年</el-descriptions-item>
          <el-descriptions-item label="服务单数">{{ currentCompanion.orderCount || 0 }}单</el-descriptions-item>
          <el-descriptions-item label="服务评分">{{ currentCompanion.rating?.toFixed(1) || '5.0' }}分</el-descriptions-item>
          <el-descriptions-item label="资质证书" :span="2">{{ currentCompanion.certifications || '暂无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer><el-button @click="viewDialogVisible = false">关闭</el-button><el-button type="primary" @click="handleEdit(currentCompanion!)">编辑</el-button></template>
    </el-dialog>

    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="姓名" prop="name"><el-input v-model="form.name" placeholder="请输入姓名" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="性别" prop="gender"><el-radio-group v-model="form.gender"><el-radio label="男">男</el-radio><el-radio label="女">女</el-radio></el-radio-group></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="年龄" prop="age"><el-input-number v-model="form.age" :min="18" :max="65" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="从业年限" prop="experience"><el-input-number v-model="form.experience" :min="0" :max="50" style="width: 100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="联系电话" prop="phone"><el-input v-model="form.phone" placeholder="请输入联系电话" /></el-form-item>
        <el-form-item label="资质证书"><el-input v-model="form.certifications" type="textarea" :rows="3" placeholder="请输入资质证书信息" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, UserFilled, CircleCheck, Clock, Remove, List, Grid, Document, Star } from '@element-plus/icons-vue'
import { companionApi, type Companion } from '../api/companion'

const loading = ref(false)
const companions = ref<Companion[]>([])
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref('')
const viewMode = ref<'table' | 'card'>('table')
const currentCompanion = ref<Companion | null>(null)

const form = reactive({ name: '', gender: '男', age: 25, phone: '', experience: 0, certifications: '' })
const rules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }, { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }],
  experience: [{ required: true, message: '请输入从业年限', trigger: 'blur' }]
}

const dialogTitle = computed(() => editingId.value ? '编辑陪诊员' : '添加陪诊员')
const availableCount = computed(() => companions.value.filter(c => c.status === 'available').length)
const busyCount = computed(() => companions.value.filter(c => c.status === 'busy').length)
const inactiveCount = computed(() => companions.value.filter(c => c.status === 'inactive').length)

const loadCompanions = async () => {
  loading.value = true
  try {
    const response = await companionApi.getList()
    if (response.success) { companions.value = response.data.map((c, i) => ({ ...c, orderCount: 50 + i * 10, rating: 4.5 + Math.random() * 0.5 })) }
  } catch (error) { console.error('加载陪诊员列表失败:', error) } finally { loading.value = false }
}

const handleAdd = () => { editingId.value = ''; resetForm(); dialogVisible.value = true }
const handleView = (row: Companion) => { currentCompanion.value = row; viewDialogVisible.value = true }
const handleEdit = (row: Companion) => { editingId.value = row.id; Object.assign(form, { name: row.name, gender: row.gender, age: row.age, phone: row.phone, experience: row.experience, certifications: row.certifications || '' }); dialogVisible.value = true; viewDialogVisible.value = false }

const handleDelete = async (row: Companion) => {
  try { await ElMessageBox.confirm('确定要删除这个陪诊员吗？', '删除确认', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }); await companionApi.delete(row.id); ElMessage.success('删除成功'); loadCompanions() } catch (error) { if (error !== 'cancel') console.error('删除失败:', error) }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try { if (editingId.value) { await companionApi.update(editingId.value, form); ElMessage.success('更新成功') } else { await companionApi.create(form); ElMessage.success('添加成功') }; dialogVisible.value = false; loadCompanions() } catch (error) { console.error('提交失败:', error) } finally { submitting.value = false }
  })
}

const resetForm = () => { Object.assign(form, { name: '', gender: '男', age: 25, phone: '', experience: 0, certifications: '' }); formRef.value?.clearValidate() }
const getStatusType = (status: string) => ({ available: 'success', busy: 'warning', inactive: 'info' }[status] || '')
const getStatusText = (status: string) => ({ available: '空闲', busy: '忙碌', inactive: '离线' }[status] || status)
const getAvatarClass = (gender: string) => gender === '女' ? 'avatar-female' : 'avatar-male'

onMounted(() => { loadCompanions() })
</script>

<style scoped>
.companions-page { display: flex; flex-direction: column; gap: 16px; }
.stat-row { margin-bottom: 0; }
.mini-stat-card { cursor: default; }
.mini-stat { display: flex; align-items: center; gap: 12px; }
.mini-stat-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 20px; }
.mini-stat-info { display: flex; flex-direction: column; }
.mini-stat-value { font-size: 22px; font-weight: 700; color: #303133; }
.mini-stat-label { font-size: 12px; color: #909399; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.header-left { display: flex; align-items: center; gap: 16px; }
.card-title { font-size: 16px; font-weight: 600; color: #303133; }
.companion-cell { display: flex; align-items: center; gap: 12px; }
.companion-avatar { font-weight: 500; color: #fff; }
.avatar-male { background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); }
.avatar-female { background: linear-gradient(135deg, #FF4D4F 0%, #CF1322 100%); }
.companion-detail { display: flex; flex-direction: column; gap: 4px; }
.companion-name { font-size: 14px; font-weight: 500; color: #303133; }
.companion-tags { display: flex; gap: 6px; }
.service-stats { display: flex; gap: 16px; font-size: 13px; color: #606266; }
.service-stats span { display: flex; align-items: center; gap: 4px; }
.card-view { min-height: 300px; }
.companion-card { background: #fff; border: 1px solid #ebeef5; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 16px; position: relative; transition: all 0.3s; }
.companion-card:hover { box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1); transform: translateY(-4px); }
.card-status { position: absolute; top: 12px; right: 12px; font-size: 12px; padding: 2px 8px; border-radius: 10px; }
.card-status.available { background: #d9f7be; color: #52C41A; }
.card-status.busy { background: #fff1b8; color: #FAAD14; }
.card-status.inactive { background: #e9e9eb; color: #909399; }
.card-avatar { margin-bottom: 12px; }
.card-name { font-size: 16px; font-weight: 600; color: #303133; margin-bottom: 10px; }
.card-tags { display: flex; justify-content: center; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
.card-stats { display: flex; justify-content: center; gap: 30px; margin-bottom: 16px; padding: 12px 0; border-top: 1px solid #f0f0f0; border-bottom: 1px solid #f0f0f0; }
.stat-item { text-align: center; }
.stat-value { display: block; font-size: 20px; font-weight: 700; color: #4F6EF7; }
.stat-label { font-size: 12px; color: #909399; }
.card-actions { display: flex; justify-content: center; gap: 10px; }
.view-content { padding: 10px 0; }
.view-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #f0f0f0; }
.view-info h3 { margin: 0 0 10px; font-size: 20px; color: #303133; }
.view-tags { display: flex; gap: 8px; }
.view-desc { margin-top: 16px; }
.gradient-primary { background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); }
.gradient-success { background: linear-gradient(135deg, #52C41A 0%, #389E0D 100%); }
.gradient-warning { background: linear-gradient(135deg, #FAAD14 0%, #D48806 100%); }
.gradient-info { background: linear-gradient(135deg, #909399 0%, #606266 100%); }
</style>
