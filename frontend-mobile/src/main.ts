import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Vant from 'vant'
import { Locale } from 'vant'
import zhCN from 'vant/es/locale/lang/zh-CN'
import 'vant/lib/index.css'
import '@vant/touch-emulator'
import './style.css'
import App from './App.vue'
import router from './router'

// 设置 Vant 语言为中文
Locale.use('zh-CN', zhCN)

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Vant)

app.mount('#app')
