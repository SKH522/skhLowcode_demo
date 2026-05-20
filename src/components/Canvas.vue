<template>
  <div
    class="canvas-wrapper"
    :class="{ 'is-preview': store.previewMode }"
    @click.self="store.selectComponent(null)"
  >
    <div
      class="canvas-surface"
      ref="canvasRef"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
      :class="{ 'drag-over': isDragOver }"
    >
      <!-- 空状态提示 -->
      <div v-if="store.components.length === 0" class="canvas-empty">
        <div class="empty-icon">
          <LayersOutline :size="32" />
        </div>
        <p class="empty-title">开始构建</p>
        <p class="empty-desc">从左侧组件库拖拽组件到此处</p>
      </div>

      <!-- 画布组件列表 -->
      <template v-for="comp in store.components" :key="comp.id">
        <div
          class="canvas-component"
          :class="{
            selected: store.selectedId === comp.id && !store.previewMode,
          }"
          :style="getComponentStyle(comp)"
          @mousedown.stop="onComponentMouseDown($event, comp.id)"
          @click.stop="handleComponentClick(comp.id)"
        >
          <!-- L型四个角落线 -->
          <template v-if="store.selectedId === comp.id && !store.previewMode">
            <span class="corner corner-tl" />
            <span class="corner corner-tr" />
            <span class="corner corner-bl" />
            <span class="corner corner-br" />
          </template>
          <ComponentRenderer :component="comp" />
        </div>
      </template>

      <!-- 拖拽预览虚线 -->
      <div
        v-if="draggingId && store.previewMode === false && dragMoved"
        class="drag-preview"
        :style="dragPreviewStyle"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { LayersOutline } from '@vicons/ionicons5'
import { useEditorStore } from '@/stores/editor'
import type { ComponentInstance, ComponentType } from '@/types/editor'
import ComponentRenderer from './ComponentRenderer.vue'

const store = useEditorStore()

const canvasRef = ref<HTMLElement | null>(null)
const isDragOver = ref<boolean>(false)
const draggingId = ref<string | null>(null)
const dragMoved = ref<boolean>(false)
const dragStartX = ref<number>(0)
const dragStartY = ref<number>(0)
const dragCompStartX = ref<number>(0)
const dragCompStartY = ref<number>(0)
const dragPreviewX = ref<number>(0)
const dragPreviewY = ref<number>(0)

/** 计算组件在画布上的绝对定位样式 */
function getComponentStyle(comp: ComponentInstance) {
  return {
    left: `${comp.x}px`,
    top: `${comp.y}px`,
    width: `${comp.width}px`,
    height: `${comp.height}px`,
  }
}

/** 拖拽预览样式 */
const dragPreviewStyle = computed(() => {
  const comp = store.components.find((c) => c.id === draggingId.value)
  if (!comp) return { display: 'none' }
  return {
    left: `${dragPreviewX.value}px`,
    top: `${dragPreviewY.value}px`,
    width: `${comp.width}px`,
    height: `${comp.height}px`,
  }
})

/** 拖入高亮 */
let dragLeaveTimer: ReturnType<typeof setTimeout> | null = null

function onDragOver(_e: DragEvent): void {
  isDragOver.value = true
  if (dragLeaveTimer) {
    clearTimeout(dragLeaveTimer)
    dragLeaveTimer = null
  }
}

function onDragLeave(): void {
  dragLeaveTimer = setTimeout(() => {
    isDragOver.value = false
  }, 100)
}

/** 放置组件 */
function onDrop(e: DragEvent): void {
  isDragOver.value = false
  const type = e.dataTransfer?.getData('application/component-type') as
    | ComponentType
    | undefined
  if (!type) return

  const canvas = canvasRef.value
  if (!canvas) return

  const rect = canvas.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  store.addComponent(type, Math.max(0, x - 50), Math.max(0, y - 18))
}

/** 点击组件 */
function handleComponentClick(id: string): void {
  if (!store.previewMode) {
    store.selectComponent(id)
  }
}

/** 组件鼠标按下 —— 启动画布内拖拽 */
function onComponentMouseDown(e: MouseEvent, id: string): void {
  if (store.previewMode) return

  store.selectComponent(id)

  const comp = store.components.find((c) => c.id === id)
  if (!comp) return

  draggingId.value = id
  dragMoved.value = false
  dragStartX.value = e.clientX
  dragStartY.value = e.clientY
  dragCompStartX.value = comp.x
  dragCompStartY.value = comp.y
  dragPreviewX.value = comp.x
  dragPreviewY.value = comp.y

  document.addEventListener('mousemove', onMouseMove)
  document.addEventListener('mouseup', onMouseUp)
}

function onMouseMove(e: MouseEvent): void {
  if (!draggingId.value) return

  const dx = e.clientX - dragStartX.value
  const dy = e.clientY - dragStartY.value

  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
    dragMoved.value = true
  }

  const newX = Math.max(0, dragCompStartX.value + dx)
  const newY = Math.max(0, dragCompStartY.value + dy)

  dragPreviewX.value = newX
  dragPreviewY.value = newY
  store.moveComponent(draggingId.value, newX, newY)
}

function onMouseUp(): void {
  draggingId.value = null
  dragMoved.value = false
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
}

/** 组件卸载时清理全局事件监听器 */
onUnmounted(() => {
  document.removeEventListener('mousemove', onMouseMove)
  document.removeEventListener('mouseup', onMouseUp)
  if (dragLeaveTimer) {
    clearTimeout(dragLeaveTimer)
    dragLeaveTimer = null
  }
})
</script>

<style scoped>
.canvas-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.canvas-surface {
  position: relative;
  width: 800px;
  height: 560px;
  min-width: 800px;
  min-height: 560px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  transition: border-color var(--transition), box-shadow var(--transition);
}

.canvas-surface.drag-over {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-glow), var(--shadow-md);
}

.canvas-wrapper.is-preview .canvas-surface {
  border-color: transparent;
  box-shadow: none;
  background: var(--bg-primary);
}

/* 空状态 */
.canvas-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
}

.empty-icon {
  color: var(--text-muted);
  opacity: 0.4;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-secondary);
}

.empty-desc {
  font-size: 12px;
  color: var(--text-muted);
}

/* 画布内组件 */
.canvas-component {
  position: absolute;
  cursor: move;
  user-select: none;
}

.canvas-component:hover {
  z-index: 5;
}

/* 选中状态 —— 虚线边框 */
.canvas-component.selected {
  z-index: 10;
  outline: 1px dashed var(--accent);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* L型四角 */
.corner {
  position: absolute;
  width: 12px;
  height: 12px;
  pointer-events: none;
  z-index: 11;
}

.corner-tl {
  top: -3px;
  left: -3px;
  border-top: 2px solid var(--accent);
  border-left: 2px solid var(--accent);
}

.corner-tr {
  top: -3px;
  right: -3px;
  border-top: 2px solid var(--accent);
  border-right: 2px solid var(--accent);
}

.corner-bl {
  bottom: -3px;
  left: -3px;
  border-bottom: 2px solid var(--accent);
  border-left: 2px solid var(--accent);
}

.corner-br {
  bottom: -3px;
  right: -3px;
  border-bottom: 2px solid var(--accent);
  border-right: 2px solid var(--accent);
}

/* 拖拽预览 */
.drag-preview {
  position: absolute;
  border: 1px dashed var(--accent);
  border-radius: var(--radius-sm);
  pointer-events: none;
  opacity: 0.5;
  z-index: 100;
}
</style>
