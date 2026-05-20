<template>
  <NDrawer
    :show="store.showDataSourcePanel"
    :width="400"
    placement="right"
    @update:show="(v: boolean) => { if (!v) store.toggleDataSourcePanel() }"
  >
    <NDrawerContent title="数据源管理" closable>
      <!-- 添加数据源 -->
      <div class="add-section">
        <div class="section-label">新建数据源</div>
        <div class="add-form">
          <NInput
            v-model:value="newSourceName"
            placeholder="数据源名称"
            size="small"
          />
          <NInput
            v-model:value="newSourceValue"
            placeholder="初始值"
            size="small"
          />
          <NButton
            type="primary"
            size="small"
            block
            :disabled="!newSourceName.trim()"
            @click="handleAdd"
          >
            <template #icon>
              <AddOutline :size="14" />
            </template>
            添加
          </NButton>
        </div>
      </div>

      <NDivider />

      <!-- 已有数据源 -->
      <div class="list-section">
        <div class="section-label">
          数据源列表 ({{ store.dataSources.length }})
        </div>
        <div v-if="store.dataSources.length === 0" class="list-empty">
          暂无数据源，点击上方添加
        </div>
        <div
          v-for="ds in store.dataSources"
          :key="ds.id"
          class="datasource-item"
        >
          <div class="ds-header">
            <div class="ds-name">
              <ServerOutline :size="14" class="ds-icon" />
              <span>{{ ds.name }}</span>
              <NTag size="tiny" :bordered="false" class="ds-id-tag">
                {{ ds.id.slice(0, 6) }}
              </NTag>
            </div>
            <NButton
              text
              size="tiny"
              type="error"
              @click="store.removeDataSource(ds.id)"
            >
              <template #icon>
                <CloseOutline :size="14" />
              </template>
            </NButton>
          </div>
          <div class="ds-value-row">
            <span class="ds-value-label">值：</span>
            <NInput
              :value="String(ds.value)"
              size="small"
              @update:value="(v: string) => store.updateDataSource(ds.id, v)"
            />
          </div>

          <!-- 显示绑定了该数据源的组件 -->
          <div class="ds-bindings">
            <span class="ds-bindings-label">绑定组件：</span>
            <template
              v-for="comp in getComponentsByDataSource(ds.id)"
              :key="comp.id"
            >
              <NTag size="tiny" type="info">{{ comp.label }}</NTag>
            </template>
            <span
              v-if="getComponentsByDataSource(ds.id).length === 0"
              class="no-binding"
            >
              无
            </span>
          </div>
        </div>
      </div>
    </NDrawerContent>
  </NDrawer>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  NDrawer,
  NDrawerContent,
  NInput,
  NButton,
  NTag,
  NDivider,
} from 'naive-ui'
import { AddOutline, CloseOutline, ServerOutline } from '@vicons/ionicons5'
import { useEditorStore } from '@/stores/editor'
import type { ComponentInstance } from '@/types/editor'

const store = useEditorStore()

const newSourceName = ref<string>('')
const newSourceValue = ref<string>('')

watch(
  () => store.showDataSourcePanel,
  (v) => {
    if (v) {
      newSourceName.value = ''
      newSourceValue.value = ''
    }
  }
)

/** 添加数据源 */
function handleAdd(): void {
  if (!newSourceName.value.trim()) return
  store.addDataSource(newSourceName.value.trim(), newSourceValue.value)
  newSourceName.value = ''
  newSourceValue.value = ''
}

/** 获取绑定到指定数据源的组件 */
function getComponentsByDataSource(sourceId: string): ComponentInstance[] {
  return store.components.filter(
    (c) => c.dataBinding?.sourceId === sourceId
  )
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

.add-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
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

.datasource-item {
  padding: 10px;
  margin-bottom: 6px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  transition: border-color var(--transition);
}

.datasource-item:hover {
  border-color: var(--border-color);
}

.ds-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.ds-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.ds-icon {
  color: var(--accent);
  opacity: 0.7;
}

.ds-id-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
}

.ds-value-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.ds-value-label {
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
}

.ds-bindings {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.ds-bindings-label {
  font-size: 11px;
  color: var(--text-muted);
}

.no-binding {
  font-size: 11px;
  color: var(--text-muted);
  font-style: italic;
}
</style>
