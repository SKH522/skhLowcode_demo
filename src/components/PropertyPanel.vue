<template>
  <div class="property-panel">
    <div class="panel-header">属性</div>

    <!-- 未选中组件 -->
    <div v-if="!comp" class="panel-empty">
      <div class="empty-icon">
        <CubeOutline :size="28" />
      </div>
      <p>选中画布上的组件<br />以编辑其属性</p>
    </div>

    <!-- 属性编辑 -->
    <div v-else class="panel-body">
      <!-- 基本信息 -->
      <div class="section">
        <div class="section-title">基本信息</div>
        <div class="prop-row">
          <span class="prop-label">类型</span>
          <NTag :bordered="false" size="small" type="info">{{ comp.label }}</NTag>
        </div>
        <div class="prop-row">
          <span class="prop-label">ID</span>
          <span class="prop-value mono">{{ comp.id.slice(0, 8) }}</span>
        </div>
      </div>

      <!-- 位置 & 尺寸 -->
      <div class="section">
        <div class="section-title">位置 & 尺寸</div>
        <div class="prop-grid-2">
          <div class="prop-field">
            <span class="prop-label">X</span>
            <NInputNumber
              :value="comp.x"
              size="tiny"
              :min="0"
              @update:value="(v: number | null) => updateProp('x', v ?? 0)"
            />
          </div>
          <div class="prop-field">
            <span class="prop-label">Y</span>
            <NInputNumber
              :value="comp.y"
              size="tiny"
              :min="0"
              @update:value="(v: number | null) => updateProp('y', v ?? 0)"
            />
          </div>
          <div class="prop-field">
            <span class="prop-label">宽</span>
            <NInputNumber
              :value="comp.width"
              size="tiny"
              :min="20"
              @update:value="(v: number | null) => updateProp('width', v ?? 100)"
            />
          </div>
          <div class="prop-field">
            <span class="prop-label">高</span>
            <NInputNumber
              :value="comp.height"
              size="tiny"
              :min="20"
              @update:value="(v: number | null) => updateProp('height', v ?? 40)"
            />
          </div>
        </div>
      </div>

      <!-- 类型特有属性 -->
      <!-- 文本组件 -->
      <div v-if="comp.type === 'text'" class="section">
        <div class="section-title">文本属性</div>
        <div class="prop-row-col">
          <span class="prop-label">内容</span>
          <NInput
            :value="comp.props.text"
            size="small"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            @update:value="(v: string) => updateProps('text', v)"
          />
        </div>
        <div class="prop-grid-2">
          <div class="prop-field">
            <span class="prop-label">字号</span>
            <NInputNumber
              :value="comp.style.fontSize || 14"
              size="tiny"
              :min="8"
              :max="120"
              @update:value="(v: number | null) => updateStyle('fontSize', v ?? 14)"
            />
          </div>
          <div class="prop-field">
            <span class="prop-label">字重</span>
            <NSelect
              :value="comp.style.fontWeight || 400"
              size="tiny"
              :options="fontWeightOptions"
              @update:value="(v: number) => updateStyle('fontWeight', v)"
            />
          </div>
        </div>
        <div class="prop-row-col">
          <span class="prop-label">颜色</span>
          <div class="color-picker-row">
            <NColorPicker
              :value="comp.style.color || '#e0e0e0'"
              :show-alpha="false"
              size="small"
              @update:value="(v: string) => updateStyle('color', v)"
            />
            <NInput
              :value="comp.style.color || '#e0e0e0'"
              size="small"
              @update:value="(v: string) => updateStyle('color', v)"
            />
          </div>
        </div>
      </div>

      <!-- 按钮组件 -->
      <div v-if="comp.type === 'button'" class="section">
        <div class="section-title">按钮属性</div>
        <div class="prop-row-col">
          <span class="prop-label">文案</span>
          <NInput
            :value="comp.props.text"
            size="small"
            @update:value="(v: string) => updateProps('text', v)"
          />
        </div>
        <div class="prop-row-col">
          <span class="prop-label">类型</span>
          <NSelect
            :value="comp.props.buttonType || 'default'"
            size="small"
            :options="buttonTypeOptions"
            @update:value="(v: string) => updateProps('buttonType', v)"
          />
        </div>
      </div>

      <!-- 输入框组件 -->
      <div v-if="comp.type === 'input'" class="section">
        <div class="section-title">输入框属性</div>
        <div class="prop-row-col">
          <span class="prop-label">占位符</span>
          <NInput
            :value="comp.props.placeholder"
            size="small"
            @update:value="(v: string) => updateProps('placeholder', v)"
          />
        </div>
        <div class="prop-row-col">
          <span class="prop-label">默认值</span>
          <NInput
            :value="comp.props.value"
            size="small"
            @update:value="(v: string) => updateProps('value', v)"
          />
        </div>
      </div>

      <!-- 图片组件 -->
      <div v-if="comp.type === 'image'" class="section">
        <div class="section-title">图片属性</div>
        <div class="prop-row-col">
          <span class="prop-label">URL</span>
          <NInput
            :value="comp.props.src"
            size="small"
            placeholder="https://..."
            @update:value="(v: string) => updateProps('src', v)"
          />
        </div>
        <div class="prop-row-col">
          <span class="prop-label">替代文本</span>
          <NInput
            :value="comp.props.alt"
            size="small"
            @update:value="(v: string) => updateProps('alt', v)"
          />
        </div>
      </div>

      <!-- 容器组件 -->
      <div v-if="comp.type === 'container'" class="section">
        <div class="section-title">容器属性</div>
        <div class="prop-row-col">
          <span class="prop-label">背景色</span>
          <div class="color-picker-row">
            <NColorPicker
              :value="comp.style.backgroundColor || 'rgba(255,255,255,0.04)'"
              :show-alpha="true"
              size="small"
              @update:value="(v: string) => updateStyle('backgroundColor', v)"
            />
            <NInput
              :value="comp.style.backgroundColor || 'rgba(255,255,255,0.04)'"
              size="small"
              @update:value="(v: string) => updateStyle('backgroundColor', v)"
            />
          </div>
        </div>
        <div class="prop-row-col">
          <span class="prop-label">圆角</span>
          <NInputNumber
            :value="parseBorderRadius(comp.style.borderRadius)"
            size="tiny"
            :min="0"
            :max="48"
            @update:value="(v: number | null) => updateStyle('borderRadius', `${v ?? 8}px`)"
          />
        </div>
      </div>

      <!-- 图表属性 -->
      <div v-if="isChartType" class="section">
        <div class="section-title">图表属性</div>
        <div class="prop-row-col">
          <span class="prop-label">标题</span>
          <NInput
            :value="comp.props.title"
            size="small"
            @update:value="(v: string) => updateProps('title', v)"
          />
        </div>
      </div>

      <!-- 数据绑定 -->
      <div class="section">
        <div class="section-title">数据绑定</div>
        <div class="prop-row-col">
          <span class="prop-label">绑定数据源</span>
          <NSelect
            :value="comp.dataBinding?.sourceId ?? null"
            size="small"
            :options="dataSourceOptions"
            placeholder="选择数据源"
            clearable
            @update:value="handleBindingChange"
          />
        </div>
      </div>

      <!-- 删除按钮 -->
      <div class="section">
        <NButton
          type="error"
          text
          size="small"
          @click="handleDelete"
          class="delete-btn"
        >
          <template #icon>
            <TrashOutline :size="14" />
          </template>
          删除组件
        </NButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  NInput,
  NInputNumber,
  NSelect,
  NTag,
  NButton,
  NColorPicker,
} from 'naive-ui'
import { CubeOutline, TrashOutline } from '@vicons/ionicons5'
import { useEditorStore } from '@/stores/editor'
import type { ComponentInstance, DataBinding } from '@/types/editor'

const store = useEditorStore()

const comp = computed<ComponentInstance | null>(() => store.selectedComponent)

const chartTypes = ['bar-chart', 'line-chart', 'pie-chart']
const isChartType = computed(() =>
  comp.value ? chartTypes.includes(comp.value.type) : false
)

/** 数据源选项 */
const dataSourceOptions = computed(() =>
  store.dataSources.map((ds) => ({
    label: ds.name,
    value: ds.id,
  }))
)

/** 字重选项 */
const fontWeightOptions = [
  { label: '常规 (400)', value: 400 },
  { label: '中等 (500)', value: 500 },
  { label: '半粗 (600)', value: 600 },
  { label: '粗体 (700)', value: 700 },
]

/** 按钮类型选项 */
const buttonTypeOptions = [
  { label: '默认', value: 'default' },
  { label: '主要', value: 'primary' },
  { label: '信息', value: 'info' },
  { label: '成功', value: 'success' },
  { label: '警告', value: 'warning' },
  { label: '错误', value: 'error' },
]

/** 解析 borderRadius 为数字 */
function parseBorderRadius(val: string | undefined): number {
  if (!val) return 0
  return parseInt(val.replace('px', ''), 10) || 0
}

/** 更新组件顶层属性 */
function updateProp(key: string, value: any): void {
  if (!comp.value) return
  store.updateComponent(comp.value.id, { [key]: value })
}

/** 更新 props */
function updateProps(key: string, value: any): void {
  if (!comp.value) return
  store.updateComponentProps(comp.value.id, key, value)
}

/** 更新 style */
function updateStyle(key: string, value: any): void {
  if (!comp.value) return
  store.updateComponentStyle(comp.value.id, key, value)
}

/** 处理数据绑定变更 */
function handleBindingChange(sourceId: string | null): void {
  if (!comp.value) return
  if (!sourceId) {
    store.setComponentDataBinding(comp.value.id, undefined)
  } else {
    const binding: DataBinding = {
      sourceId,
      property: comp.value.type === 'text' ? 'text' : 'value',
    }
    store.setComponentDataBinding(comp.value.id, binding)
  }
}

/** 删除组件 */
function handleDelete(): void {
  if (!comp.value) return
  store.removeComponent(comp.value.id)
}
</script>

<style scoped>
.property-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.panel-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-muted);
  font-size: 13px;
  text-align: center;
  padding: 24px;
}

.empty-icon {
  opacity: 0.3;
  color: var(--text-muted);
}

.section {
  padding: 10px 8px;
  border-bottom: 1px solid var(--border-color);
}

.section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.prop-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.prop-row-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}

.prop-label {
  font-size: 12px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.prop-value {
  font-size: 12px;
  color: var(--text-primary);
}

.prop-value.mono {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 11px;
  color: var(--text-muted);
}

.prop-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 4px;
}

.prop-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-btn {
  width: 100%;
}

/* NaiveUI 元素覆写 */
:deep(.n-input-number) {
  width: 100%;
}
:deep(.n-select) {
  width: 100%;
}
:deep(.n-input) {
  width: 100%;
}
</style>
