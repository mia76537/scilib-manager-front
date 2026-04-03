import { createApp } from 'vue'
import { createPinia } from 'pinia'

import 'echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { RadarChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import VChart, { THEME_KEY } from 'vue-echarts'

import App from './App.vue'
import router from './router'

use([CanvasRenderer, RadarChart, TitleComponent, TooltipComponent, LegendComponent])
// --------------------------

const app = createApp(App)
app.component('VChart', VChart)

app.use(createPinia())
app.use(router)

app.mount('#app')
