<template>
  <NDrawer
    :show="store.showEventPanel"
    :width="420"
    placement="right"
    @update:show="(v: boolean) => { if (!v) store.toggleEventPanel() }"
  >
    <NDrawerContent title="事件绑定" closable>
      <!-- 新增绑定 -->
      <div class="add-section">
        <div class="section-label">新建绑定</div>
        <div class="bind-form">
          <div class="form-row">
            <span class="form-label">源组件</span>
            <NSelect
              v-model:value="form.sourceId"
              :options="componentOptions"
              placeholder="选择源组件"
              size="small"
            />
          </div>
          <div class="form-row">
            <span class="form-label">事件</span>
            <NSelect
              v-model:value="form.event"
              :options="eventOptions"
              placeholder="选择事件"
              size="small"
            />
          </div>
          <div class="form-row">
            <span class="form-label">目标组件</span>
            <NSelect
              v-model:value="form.targetId"
              :options="componentOptions"
              placeholder="选择目标组件"
              size="small"
            />
          </div>
          <div class="form-row">
            <span class="form-label">动作</span>
            <NSelect
              v-model:value="form.action"
              :options="actionOptions"
              placeholder="选择动作"
              size="small"
            />
          </div>

          <!-- updateText 动作参数 -->
          <div v-if="form.action === 'updateText'" class="form-row">
            <span class="form-label">新文本</span>
            <NInput
              v-model:value="form.payloadText"
              placeholder="输入要设置的文本"
              size="small"
            />
          </div>

          <!-- updateStyle 动作参数 -->
          <div v-if="form.action === 'updateStyle'" class="form-row">
            <span class="form-label">样式属性</span>
            <NSelect
              v-model:value="form.payloadStyleKey"
              :options="styleKeyOptions"
              placeholder="选择样式属性"
              size="small"
            />
          </div>
          <div v-if="form.action === 'updateStyle'" class="form-row">
            <span class="form-label">样式值</span>
            <NInput
              v-model:value="form.payloadStyleValue"
              placeholder="e.g. #ff0000, 18px"
              size="small"
            />
          </div>

          <!-- updateDataSource 动作参数 -->
          <div v-if="form.action === 'updateDataSource'" class="form-row">
            <span class="form-label">数据源</span>
            <NSelect
              v-model:value="form.payloadDataSourceId"
              :options="dataSourceSelectOptions"
              placeholder="选择数据源"
              size="small"
            />
          </div>
          <div v-if="form.action === 'updateDataSource'" class="form-row">
            <span class="form-label">新值</span>
            <NInput
              v-model:value="form.payloadValue"
              placeholder="输入新值"
              size="small"
            />
          </div>

          <!-- setComponentProp 动作参数 -->
          <div v-if="form.action === 'setComponentProp'" class="form-row">
            <span class="form-label">目标属性</span>
            <NSelect
              v-model:value="form.payloadPropKey"
              :options="propKeyOptions"
              size="small"
            />
          </div>
          <div v-if="form.action === 'setComponentProp'" class="form-row">
            <span class="form-label">值来源</span>
            <NSelect
              v-model:value="form.payloadValueMode"
              :options="valueModeOptions"
              size="small"
            />
          </div>
          <div v-if="form.action === 'setComponentProp' && form.payloadValueMode === 'static'" class="form-row">
            <span class="form-label">值</span>
            <NInput
              v-model:value="form.payloadPropValue"
              placeholder="输入要设置的值"
              size="small"
            />
          </div>
          <div v-if="form.action === 'setComponentProp' && form.payloadValueMode === 'source'" class="form-row">
            <span class="form-label">取值组件</span>
            <NSelect
              v-model:value="form.payloadValueSourceId"
              :options="componentOptions"
              placeholder="选择要读取的组件"
              size="small"
            />
          </div>

          <NButton
            type="primary"
            size="small"
            block
            :disabled="!canAdd"
            @click="handleAdd"
          >
            <template #icon>
              <AddOutline :size="14" />
            </template>
            添加绑定
          </NButton>
        </div>
      </div>

      <NDivider />

      <!-- 已有绑定列表 -->
      <div class="list-section">
        <div class="section-label">
          已有绑定 ({{ store.eventBindings.length }})
        </div>
        <div v-if="store.eventBindings.length === 0" class="list-empty">
          暂无事件绑定
        </div>
        <div
          v-for="binding in store.eventBindings"
          :key="binding.id"
          class="binding-item"
        >
          <div class="binding-info">
            <div class="binding-path">
              <NTag size="tiny" type="info">{{ getComponentLabel(binding.sourceId) }}</NTag>
              <span class="binding-arrow">→</span>
              <span class="binding-event">{{ binding.event }}</span>
              <span class="binding-arrow">→</span>
              <NTag size="tiny">{{ getComponentLabel(binding.targetId) }}</NTag>
            </div>
            <div class="binding-action">
              {{ actionLabel(binding.action) }}
            </div>
          </div>
          <NButton
            text
            size="tiny"
            type="error"
            @click="store.removeEventBinding(binding.id)"
          >
            <template #icon>
              <CloseOutline :size="14" />
            </template>
          </NButton>
        </div>
      </div>
    </NDrawerContent>
  </NDrawer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NDrawer,
  NDrawerContent,
  NSelect,
  NInput,
  NButton,
  NTag,
  NDivider,
} from 'naive-ui'
import { AddOutline, CloseOutline } from '@vicons/ionicons5'
import { useEditorStore } from '@/stores/editor'
import {
  AVAILABLE_EVENTS,
  AVAILABLE_ACTIONS,
} from '@/types/editor'
import type { ActionType } from '@/types/editor'

const store = useEditorStore()

// 表单状态
const form = ref({
  sourceId: null as string | null,
  event: 'click' as string,
  targetId: null as string | null,
  action: 'updateText' as string,
  payloadText: '',
  payloadStyleKey: 'color',
  payloadStyleValue: '',
  payloadDataSourceId: null as string | null,
  payloadValue: '',
  payloadPropKey: 'text' as string,
  payloadValueMode: 'static' as string,
  payloadPropValue: '',
  payloadValueSourceId: null as string | null,
})

// 选项
const componentOptions = computed(() =>
  store.components.map((c) => ({
    label: `${c.label} (${c.id.slice(0, 6)})`,
    value: c.id,
  }))
)

const eventOptions = AVAILABLE_EVENTS.map((e) => ({
  label: e.label,
  value: e.value,
}))

const actionOptions = AVAILABLE_ACTIONS.map((a) => ({
  label: a.label,
  value: a.value,
}))

const styleKeyOptions = [
  { label: '颜色 (color)', value: 'color' },
  { label: '字号 (fontSize)', value: 'fontSize' },
  { label: '背景色 (backgroundColor)', value: 'backgroundColor' },
  { label: '边框颜色 (borderColor)', value: 'borderColor' },
]

const dataSourceSelectOptions = computed(() =>
  store.dataSources.map((ds) => ({
    label: ds.name,
    value: ds.id,
  }))
)

const propKeyOptions = [
  { label: '文本 (text)', value: 'text' },
  { label: '值 (value)', value: 'value' },
]

const valueModeOptions = [
  { label: '固定值', value: 'static' },
  { label: '使用源组件当前值', value: 'source' },
]

const canAdd = computed(() => {
  if (!form.value.sourceId || !form.value.targetId || !form.value.action) return false
  // 防止源组件和目标组件相同
  if (form.value.sourceId === form.value.targetId) return false
  // updateStyle 需要样式属性和值非空
  if (form.value.action === 'updateStyle') {
    if (!form.value.payloadStyleKey || !form.value.payloadStyleValue) return false
  }
  // updateDataSource 需要数据源ID非空
  if (form.value.action === 'updateDataSource') {
    if (!form.value.payloadDataSourceId) return false
  }
  // setComponentProp 固定值模式需要值非空，源值模式需要选择取值组件
  if (form.value.action === 'setComponentProp') {
    if (form.value.payloadValueMode === 'static') {
      if (form.value.payloadPropValue === '') return false
    } else {
      if (!form.value.payloadValueSourceId) return false
    }
  }
  return true
})

// 当面板打开/关闭时重置表单
watch(
  () => store.showEventPanel,
  (v) => {
    if (v) resetForm()
  }
)

function resetForm(): void {
  form.value = {
    sourceId: null,
    event: 'click',
    targetId: null,
    action: 'updateText',
    payloadText: '',
    payloadStyleKey: 'color',
    payloadStyleValue: '',
    payloadDataSourceId: null,
    payloadValue: '',
    payloadPropKey: 'text',
    payloadValueMode: 'static',
    payloadPropValue: '',
    payloadValueSourceId: null,
  }
}

/** 获取组件标签 */
function getComponentLabel(id: string): string {
  const comp = store.components.find((c) => c.id === id)
  return comp ? `${comp.label}` : '未知'
}

/** 动作标签 */
function actionLabel(action: string): string {
  const found = AVAILABLE_ACTIONS.find((a) => a.value === action)
  return found?.label ?? action
}

/** 添加绑定 */
function handleAdd(): void {
  if (!canAdd.value) return

  const payload: Record<string, any> = {}
  switch (form.value.action) {
    case 'updateText':
      payload.text = form.value.payloadText
      break
    case 'updateStyle':
      payload.styleKey = form.value.payloadStyleKey
      payload.styleValue = form.value.payloadStyleValue
      break
    case 'updateDataSource':
      payload.dataSourceId = form.value.payloadDataSourceId
      payload.value = form.value.payloadValue
      break
    case 'setComponentProp':
      payload.propKey = form.value.payloadPropKey
      payload.useSourceValue = form.value.payloadValueMode === 'source'
      if (payload.useSourceValue) {
        payload.valueSourceId = form.value.payloadValueSourceId
      } else {
        payload.propValue = form.value.payloadPropValue
      }
      break
  }

  store.addEventBinding({
    sourceId: form.value.sourceId!,
    event: form.value.event,
    targetId: form.value.targetId!,
    action: form.value.action as ActionType,
    payload,
  })

  resetForm()
}
</script>

<style scoped>
.add-section {
  margin-bottom: 4px;
}

.section-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.bind-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-label {
  font-size: 12px;
  color: var(--text-secondary);
  flex-shrink: 0;
  width: 60px;
}

.form-row :deep(.n-select),
.form-row :deep(.n-input) {
  flex: 1;
}

.list-section {
  margin-top: 4px;
}

.list-empty {
  font-size: 13px;
  color: var(--text-muted);
  text-align: center;
  padding: 20px 0;
}

.binding-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  margin-bottom: 4px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  transition: border-color var(--transition);
}

.binding-item:hover {
  border-color: var(--border-color);
}

.binding-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.binding-path {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.binding-arrow {
  color: var(--text-muted);
  font-size: 10px;
}

.binding-event {
  font-size: 11px;
  color: var(--accent);
  background: var(--accent-light);
  padding: 1px 6px;
  border-radius: 3px;
}

.binding-action {
  font-size: 11px;
  color: var(--text-muted);
}
</style>
