<template>
  <div class="main-layout">
    <router-view />
    
    <van-tabbar 
      v-model="active" 
      route 
      fixed 
      placeholder
      active-color="#1989fa"
      inactive-color="#7d7e80"
    >
      <van-tabbar-item to="/home" icon="wap-home-o">
        首页
      </van-tabbar-item>
      <van-tabbar-item to="/appointments" icon="notes-o">
        预约
      </van-tabbar-item>
      <van-tabbar-item to="/payment-records" icon="orders-o">
        支付记录
      </van-tabbar-item>
      <van-tabbar-item to="/profile" icon="user-o">
        我的
      </van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const active = ref(0)

// 根据当前路由设置激活的标签
watch(() => route.path, (path) => {
  if (path.startsWith('/home')) {
    active.value = 0
  } else if (path.startsWith('/appointments')) {
    active.value = 1
  } else if (path.startsWith('/payment-records')) {
    active.value = 2
  } else if (path.startsWith('/profile')) {
    active.value = 3
  }
}, { immediate: true })
</script>

<style scoped>
.main-layout {
  height: 100%;
}

:deep(.van-tabbar) {
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
}

:deep(.van-tabbar-item__icon) {
  font-size: 22px;
}

:deep(.van-tabbar-item__text) {
  font-size: 12px;
  margin-top: 4px;
}
</style>
