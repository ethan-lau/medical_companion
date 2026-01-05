<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6" v-for="(stat, index) in statCards" :key="stat.key">
        <el-card class="stat-card" :style="{ animationDelay: `${index * 0.1}s` }" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" :class="stat.gradient">
              <el-icon :size="28"><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">{{ stat.label }}</p>
              <p class="stat-value">
                <span class="value-prefix" v-if="stat.prefix">{{ stat.prefix }}</span>
                {{ stat.value }}
                <span class="value-suffix" v-if="stat.suffix">{{ stat.suffix }}</span>
              </p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title"><el-icon><TrendCharts /></el-icon> 业务趋势（近7天）</span>
            </div>
          </template>
          <div ref="trendChartRef" style="height: 320px" v-loading="loadingStats"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card shadow="hover" class="pie-card">
          <template #header>
            <div class="card-header">
              <span class="card-title"><el-icon><PieChart /></el-icon> 订单状态分布</span>
            </div>
          </template>
          <div ref="orderChartRef" style="height: 320px" v-loading="loadingStats"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据列表区域 -->
    <el-row :gutter="20" class="table-row">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title"><el-icon><Clock /></el-icon> 待处理预约 ({{ pendingAppointments.length }})</span>
              <el-button type="primary" link @click="goToAppointments">查看全部 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
          </template>
          <div class="pending-list" v-loading="loadingAppointments">
            <div v-for="item in pendingAppointments" :key="item.id" class="pending-item">
              <div class="pending-avatar"><el-avatar :size="40">{{ item.patientName?.charAt(0) }}</el-avatar></div>
              <div class="pending-info">
                <div class="pending-main">
                  <span class="pending-name">{{ item.patientName }}</span>
                  <el-tag size="small" type="warning">待分配</el-tag>
                </div>
                <div class="pending-detail">
                  <span><el-icon><Location /></el-icon> {{ item.hospitalName }}</span>
                  <span><el-icon><OfficeBuilding /></el-icon> {{ item.department }}</span>
                </div>
                <div class="pending-time"><el-icon><Clock /></el-icon> {{ formatDateTime(item.appointmentTime) }}</div>
              </div>
              <el-button type="primary" size="small" @click="goToAppointments">分配</el-button>
            </div>
            <el-empty v-if="!loadingAppointments && pendingAppointments.length === 0" description="暂无待处理预约" />
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title"><el-icon><Star /></el-icon> 优秀陪诊员</span>
              <el-button type="primary" link @click="goToCompanions">查看全部 <el-icon><ArrowRight /></el-icon></el-button>
            </div>
          </template>
          <div class="companion-list" v-loading="loadingCompanions">
            <div v-for="(item, index) in topCompanions" :key="item.id" class="companion-item">
              <div class="companion-rank" :class="`rank-${index + 1}`">{{ index + 1 }}</div>
              <el-avatar :size="44" class="companion-avatar">{{ item.name?.charAt(0) }}</el-avatar>
              <div class="companion-info">
                <div class="companion-name">{{ item.name }} <el-tag size="small" :type="item.gender === '女' || item.gender === 'female' ? 'danger' : 'primary'">{{ item.gender === 'female' ? '女' : item.gender === 'male' ? '男' : item.gender }}</el-tag></div>
                <div class="companion-stats">
                  <span><el-icon><Briefcase /></el-icon> {{ item.experience || '经验丰富' }}</span>
                  <span><el-icon><Document /></el-icon> {{ item.serviceCount || 0 }}单</span>
                </div>
              </div>
              <div class="companion-rating">
                <div class="rating-score">{{ Number(item.rating || 5).toFixed(1) }}</div>
                <el-rate :model-value="Number(item.rating || 5)" disabled size="small" />
              </div>
            </div>
            <el-empty v-if="!loadingCompanions && topCompanions.length === 0" description="暂无陪诊员数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { Calendar, Document, UserFilled, Money, TrendCharts, PieChart, Clock, ArrowRight, Location, OfficeBuilding, Star, Briefcase } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { appointmentApi } from '../api/appointment'
import { companionApi } from '../api/companion'
import { statsApi, type DashboardStats } from '../api/stats'

const router = useRouter()
const trendChartRef = ref<HTMLElement>()
const orderChartRef = ref<HTMLElement>()

const loadingStats = ref(false)
const loadingAppointments = ref(false)
const loadingCompanions = ref(false)
const pendingAppointments = ref<any[]>([])
const topCompanions = ref<any[]>([])
const dashboardStats = ref<DashboardStats | null>(null)

// 统计卡片数据
const statCards = computed(() => [
  { key: 'todayAppointments', label: '今日预约', value: dashboardStats.value?.today.appointments || 0, icon: markRaw(Calendar), gradient: 'gradient-primary' },
  { key: 'todayOrders', label: '今日订单', value: dashboardStats.value?.today.orders || 0, icon: markRaw(Document), gradient: 'gradient-success' },
  { key: 'availableCompanions', label: '在线陪诊员', value: dashboardStats.value?.today.availableCompanions || 0, icon: markRaw(UserFilled), gradient: 'gradient-warning', suffix: '人' },
  { key: 'todayRevenue', label: '今日收入', value: dashboardStats.value?.today.revenue?.toFixed(0) || '0', icon: markRaw(Money), gradient: 'gradient-danger', prefix: '¥' }
])

let trendChart: echarts.ECharts | null = null
let orderChart: echarts.ECharts | null = null

const loadDashboardStats = async () => {
  loadingStats.value = true
  try {
    const response = await statsApi.getDashboardStats()
    if (response.success) {
      dashboardStats.value = response.data
      initTrendChart()
      initOrderChart()
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用默认数据
    initTrendChart()
    initOrderChart()
  } finally {
    loadingStats.value = false
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  trendChart = echarts.init(trendChartRef.value)
  
  const trend = dashboardStats.value?.weeklyTrend || []
  const xAxisData = trend.length > 0 ? trend.map(t => t.dayName) : ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const appointmentsData = trend.length > 0 ? trend.map(t => t.appointments) : [12, 15, 10, 18, 14, 20, 16]
  const ordersData = trend.length > 0 ? trend.map(t => t.orders) : [8, 10, 7, 12, 10, 15, 12]
  const revenueData = trend.length > 0 ? trend.map(t => t.revenue) : [2400, 3000, 2100, 3600, 3000, 4500, 3600]

  trendChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
    legend: { data: ['预约数', '订单数', '收入'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '12%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: xAxisData, axisLine: { lineStyle: { color: '#e0e0e0' } }, axisLabel: { color: '#666' } },
    yAxis: [
      { type: 'value', name: '数量', axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { type: 'dashed', color: '#f0f0f0' } } },
      { type: 'value', name: '收入(元)', axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: false } }
    ],
    series: [
      { name: '预约数', type: 'bar', data: appointmentsData, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#4F6EF7' }, { offset: 1, color: '#6B85F9' }]), borderRadius: [4, 4, 0, 0] }, barWidth: 20 },
      { name: '订单数', type: 'bar', data: ordersData, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#52C41A' }, { offset: 1, color: '#73D13D' }]), borderRadius: [4, 4, 0, 0] }, barWidth: 20 },
      { name: '收入', type: 'line', yAxisIndex: 1, data: revenueData, smooth: true, symbol: 'circle', symbolSize: 8, itemStyle: { color: '#FAAD14' }, lineStyle: { width: 3 }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(250, 173, 20, 0.3)' }, { offset: 1, color: 'rgba(250, 173, 20, 0.05)' }]) } }
    ]
  })
}

const initOrderChart = () => {
  if (!orderChartRef.value) return
  orderChart = echarts.init(orderChartRef.value)
  
  const distribution = dashboardStats.value?.orderStatusDistribution || [
    { value: 15, name: '待支付' },
    { value: 28, name: '已支付' },
    { value: 35, name: '进行中' },
    { value: 85, name: '已完成' },
    { value: 8, name: '已取消' }
  ]
  
  const colorMap: Record<string, string> = {
    '待支付': '#FAAD14', '已支付': '#4F6EF7', '进行中': '#52C41A', '已完成': '#909399', '已取消': '#FF4D4F', '已评价': '#722ED1'
  }
  
  const data = distribution.map(item => ({ ...item, itemStyle: { color: colorMap[item.name] || '#909399' } }))

  orderChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'horizontal', bottom: 0, itemWidth: 12, itemHeight: 12 },
    series: [{ type: 'pie', radius: ['45%', '70%'], center: ['50%', '45%'], avoidLabelOverlap: false, itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 }, label: { show: true, position: 'outside', formatter: '{b}\n{c}单' }, labelLine: { length: 15, length2: 10 }, data }]
  })
}

const loadPendingAppointments = async () => {
  loadingAppointments.value = true
  try {
    const response = await appointmentApi.getList({ status: 'pending' })
    if (response.success) { pendingAppointments.value = response.data.slice(0, 5) }
  } catch (error) { console.error('加载待处理预约失败:', error) } finally { loadingAppointments.value = false }
}

const loadTopCompanions = async () => {
  loadingCompanions.value = true
  try {
    const response = await companionApi.getList()
    if (response.success) {
      topCompanions.value = response.data
        .map(c => ({ ...c, rating: Number(c.rating) || 0, serviceCount: Number(c.serviceCount) || 0 }))
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 5)
    }
  } catch (error) { console.error('加载陪诊员失败:', error) } finally { loadingCompanions.value = false }
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const goToAppointments = () => router.push('/appointments')
const goToCompanions = () => router.push('/companions')

const handleResize = () => { trendChart?.resize(); orderChart?.resize() }

onMounted(() => {
  loadDashboardStats()
  loadPendingAppointments()
  loadTopCompanions()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard { min-height: 100%; }
.stat-row { margin-bottom: 20px; }
.stat-card { animation: fadeInUp 0.5s ease-out forwards; opacity: 0; }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.stat-content { display: flex; align-items: flex-start; gap: 16px; }
.stat-icon { width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; }
.stat-info { flex: 1; min-width: 0; }
.stat-label { margin: 0; font-size: 13px; color: #909399; }
.stat-value { margin: 6px 0; font-size: 28px; font-weight: 700; color: #303133; display: flex; align-items: baseline; gap: 2px; }
.value-prefix { font-size: 18px; font-weight: 500; }
.value-suffix { font-size: 14px; font-weight: 400; color: #606266; margin-left: 2px; }
.chart-row { margin-bottom: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.card-title { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; color: #303133; }
.table-row .el-col { margin-bottom: 20px; }
.pending-list { min-height: 300px; }
.pending-item { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid #f5f5f5; }
.pending-item:last-child { border-bottom: none; }
.pending-info { flex: 1; min-width: 0; }
.pending-main { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.pending-name { font-size: 14px; font-weight: 500; color: #303133; }
.pending-detail { display: flex; gap: 16px; font-size: 12px; color: #909399; margin-bottom: 4px; }
.pending-detail span { display: flex; align-items: center; gap: 4px; }
.pending-time { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #4F6EF7; }
.companion-list { min-height: 300px; }
.companion-item { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f5f5f5; }
.companion-item:last-child { border-bottom: none; }
.companion-rank { width: 24px; height: 24px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; color: #fff; background: #909399; }
.rank-1 { background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); }
.rank-2 { background: linear-gradient(135deg, #C0C0C0 0%, #A0A0A0 100%); }
.rank-3 { background: linear-gradient(135deg, #CD7F32 0%, #B87333 100%); }
.companion-avatar { background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); color: #fff; font-weight: 500; }
.companion-info { flex: 1; min-width: 0; }
.companion-name { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: #303133; margin-bottom: 4px; }
.companion-stats { display: flex; gap: 16px; font-size: 12px; color: #909399; }
.companion-stats span { display: flex; align-items: center; gap: 4px; }
.companion-rating { text-align: center; }
.rating-score { font-size: 18px; font-weight: 700; color: #FAAD14; margin-bottom: 2px; }
.gradient-primary { background: linear-gradient(135deg, #4F6EF7 0%, #3A56D4 100%); }
.gradient-success { background: linear-gradient(135deg, #52C41A 0%, #389E0D 100%); }
.gradient-warning { background: linear-gradient(135deg, #FAAD14 0%, #D48806 100%); }
.gradient-danger { background: linear-gradient(135deg, #FF4D4F 0%, #CF1322 100%); }
@media (max-width: 768px) { .stat-row .el-col { margin-bottom: 12px; } .stat-value { font-size: 22px; } }
</style>
