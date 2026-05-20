<template>
  <div class="component-panel">
    <div class="panel-header">组件库</div>
    <div class="panel-body">
      <NCollapse :default-expanded-names="['基础组件', '布局组件']" accordion>
        <NCollapseItem
          v-for="category in categories"
          :key="category"
          :name="category"
          :title="category"
        >
          <div class="component-grid">
            <div
              v-for="template in getTemplatesByCategory(category)"
              :key="template.type"
              class="component-item"
              draggable="true"
              @dragstart="onDragStart($event, template)"
              @dragend="onDragEnd"
            >
              <div class="component-icon">
                <component :is="iconMap[template.type]" :size="20" />
              </div>
              <span class="component-label">{{ template.label }}</span>
            </div>
          </div>
        </NCollapseItem>
      </NCollapse>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { NCollapse, NCollapseItem } from 'naive-ui'
import {
  TextOutline,
  RadioButtonOnOutline,
  CreateOutline,
  ImageOutline,
  TabletLandscapeOutline,
  BarChartOutline,
  TrendingUpOutline,
  PieChartOutline,
} from '@vicons/ionicons5'
import type { Component, FunctionalComponent } from 'vue'
import { useEditorStore } from '@/stores/editor'
import type { ComponentTemplate, ComponentType } from '@/types/editor'

const store = useEditorStore()

/** 图标映射 */
const iconMap: Record<ComponentType, Component | FunctionalComponent> = {
  text: TextOutline,
  button: RadioButtonOnOutline,
  input: CreateOutline,
  image: ImageOutline,
  container: TabletLandscapeOutline,
  'bar-chart': BarChartOutline,
  'line-chart': TrendingUpOutline,
  'pie-chart': PieChartOutline,
} as any

/** 获取所有分类 */
const categories = computed<string[]>(() => {
  const cats = new Set<string>()
  store.componentTemplates.forEach((t) => cats.add(t.category))
  return Array.from(cats)
})

/** 按分类获取模板 */
function getTemplatesByCategory(category: string): ComponentTemplate[] {
  return store.componentTemplates.filter((t) => t.category === category)
}

/** 拖拽开始 */
function onDragStart(e: DragEvent, template: ComponentTemplate): void {
  if (!e.dataTransfer) return
  e.dataTransfer.effectAllowed = 'copy'
  e.dataTransfer.setData('application/component-type', template.type)
  const el = e.target as HTMLElement
  el.classList.add('dragging')
}

/** 拖拽结束 */
function onDragEnd(e: DragEvent): void {
  const el = e.target as HTMLElement
  el.classList.remove('dragging')
}
</script>

<style scoped>
.component-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 4px;
}

.component-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px 8px 8px;
}

.component-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 6px;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  background: rgba(255, 255, 255, 0.02);
  cursor: grab;
  transition: all var(--transition);
  user-select: none;
}

.component-item:hover {
  background: rgba(64, 158, 255, 0.08);
  border-color: rgba(64, 158, 255, 0.2);
}

.component-item:active {
  cursor: grabbing;
  transform: scale(0.95);
}

.component-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: rgba(64, 158, 255, 0.1);
  color: var(--accent);
}

.component-label {
  font-size: 11px;
  color: var(--text-secondary);
  text-align: center;
  line-height: 1.2;
}

/* NaiveUI Collapse 暗色覆写 */
:deep(.n-collapse-item__header) {
  font-size: 12px !important;
  padding: 8px 12px !important;
}

:deep(.n-collapse-item__content-inner) {
  padding: 0 !important;
}
</style>
