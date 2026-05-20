<template>
  <div class="component-renderer" :style="wrapperStyle">
    <!-- 文本 -->
    <span v-if="component.type === 'text'" class="rendered-text">
      {{ displayText }}
    </span>

    <!-- 按钮 -->
    <NButton
      v-else-if="component.type === 'button'"
      :type="component.props.buttonType || 'default'"
      :size="component.props.size || 'medium'"
      @click="handleClick"
      class="rendered-button"
    >
      {{ displayText }}
    </NButton>

    <!-- 输入框 -->
    <NInput
      v-else-if="component.type === 'input'"
      :value="displayText"
      :placeholder="component.props.placeholder || '请输入'"
      size="small"
      @update:value="handleInputChange"
      @focus="handleFocus"
      @blur="handleBlur"
      class="rendered-input"
    />

    <!-- 图片 -->
    <div
      v-else-if="component.type === 'image'"
      class="rendered-image"
      :style="{ backgroundColor: component.style.backgroundColor || '#2a2a3e' }"
    >
      <img
        v-if="component.props.src"
        :src="component.props.src"
        :alt="component.props.alt || '图片'"
        class="image-content"
      />
      <ImageOutline v-else :size="28" class="image-placeholder" />
    </div>

    <!-- 容器 -->
    <div
      v-else-if="component.type === 'container'"
      class="rendered-container"
    />

    <!-- 图表组件 -->
    <div v-else-if="isChartType" class="chart-container">
      <div ref="chartDomRef" class="chart-dom"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { NButton, NInput } from 'naive-ui'
import { ImageOutline } from '@vicons/ionicons5'
import * as echarts from 'echarts'
import { useEditorStore } from '@/stores/editor'
import type { ComponentInstance } from '@/types/editor'

const props = defineProps<{
  component: ComponentInstance
}>()

const store = useEditorStore()

const chartDomRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const chartTypes = ['bar-chart', 'line-chart', 'pie-chart'] as const
const isChartType = computed(() =>
  (chartTypes as readonly string[]).includes(props.component.type)
)

/** 显示文本：优先使用数据绑定值 */
const displayText = computed<string>(() => {
  const comp = props.component

  const boundValue = store.resolveBindingValue(comp)
  if (boundValue !== undefined) {
    return String(boundValue)
  }

  return comp.props.text ?? comp.props.value ?? comp.props.placeholder ?? ''
})

/** 内联样式 */
const wrapperStyle = computed<Record<string, string>>(() => {
  return {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
})

/** 获取图表数据 */
function getChartData(): { name: string; value: number }[] {
  const comp = props.component
  if (!comp.dataBinding) return []
  const ds = store.dataSources.find((d) => d.id === comp.dataBinding.sourceId)
  if (!ds) return []
  try {
    const val = typeof ds.value === 'string' ? JSON.parse(ds.value) : ds.value
    if (Array.isArray(val)) {
      return val.map((d: any) => ({
        name: String(d.name ?? d.label ?? ''),
        value: Number(d.value ?? 0),
      }))
    }
    return []
  } catch {
    return []
  }
}

/** 构建 ECharts 配置 */
function buildChartOption(): echarts.EChartsOption {
  const data = getChartData()
  const title = props.component.props.title || '图表'
  const type = props.component.type

  if (type === 'pie-chart') {
    return {
      title: {
        text: title,
        left: 'center',
        textStyle: { color: '#e0e0e0', fontSize: 13 },
      },
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: '60%',
          center: ['50%', '55%'],
          data: data.map((d) => ({ name: d.name, value: d.value })),
          label: { color: '#a0a0b8' },
        },
      ],
    }
  }

  const isBar = type === 'bar-chart'
  return {
    title: {
      text: title,
      left: 'center',
      textStyle: { color: '#e0e0e0', fontSize: 13 },
    },
    tooltip: { trigger: 'axis' },
    grid: { top: 45, left: 20, right: 20, bottom: 20, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.name),
      axisLine: { lineStyle: { color: '#606080' } },
      axisLabel: { color: '#a0a0b8', fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#606080' } },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisLabel: { color: '#a0a0b8', fontSize: 10 },
    },
    series: [
      {
        type: isBar ? 'bar' : 'line',
        data: data.map((d) => d.value),
        smooth: !isBar,
        itemStyle: { color: '#409eff' },
        ...(isBar
          ? {}
          : { areaStyle: { color: 'rgba(64,158,255,0.1)' } }),
      },
    ],
  }
}

/** 初始化图表 */
function initChart(): void {
  if (!chartDomRef.value || !isChartType.value) return
  if (chartInstance) chartInstance.dispose()
  chartInstance = echarts.init(chartDomRef.value)
  chartInstance.setOption(buildChartOption())
}

function handleResize(): void {
  chartInstance?.resize()
}

// 数据源变更重新渲染
watch(
  () => [props.component.dataBinding?.sourceId, store.dataSources.length],
  () => {
    if (chartInstance && isChartType.value) {
      chartInstance.setOption(buildChartOption())
    }
  },
  { deep: true }
)

// 预览模式切换 resize
watch(
  () => store.previewMode,
  () => {
    nextTick(() => handleResize())
  }
)

onMounted(() => {
  if (isChartType.value) {
    nextTick(() => initChart())
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})

/** 按钮点击 */
function handleClick(): void {
  if (store.previewMode) {
    store.triggerEvent(props.component.id, 'click')
  }
}

/** 输入框变更 */
function handleInputChange(value: string): void {
  store.updateComponentProps(props.component.id, 'value', value)
  store.triggerEvent(props.component.id, 'input')
  store.triggerEvent(props.component.id, 'change')
}

/** 输入框聚焦 */
function handleFocus(): void {
  store.triggerEvent(props.component.id, 'focus')
}

/** 输入框失焦 */
function handleBlur(): void {
  store.triggerEvent(props.component.id, 'blur')
}
</script>

<style scoped>
.component-renderer {
  overflow: hidden;
}

.rendered-text {
  display: block;
  word-break: break-word;
  white-space: pre-wrap;
  line-height: 1.4;
  width: 100%;
}

.rendered-button {
  width: 100%;
  height: 100%;
}

.rendered-input {
  width: 100%;
}

.rendered-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.image-content {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  color: var(--text-muted);
  opacity: 0.4;
}

.rendered-container {
  width: 100%;
  height: 100%;
}

.chart-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-dom {
  width: 100%;
  height: 100%;
  min-height: 120px;
}
</style>
