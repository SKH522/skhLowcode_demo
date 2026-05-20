<template>
  <header class="toolbar">
    <div class="toolbar-left">
      <div class="logo">
        <svg class="logo-icon" viewBox="0 0 32 32" width="22" height="22">
          <rect x="2" y="2" width="12" height="12" rx="3" fill="rgba(64,158,255,0.6)" />
          <rect x="18" y="2" width="12" height="12" rx="3" fill="rgba(64,158,255,0.4)" />
          <rect x="2" y="18" width="12" height="12" rx="3" fill="rgba(64,158,255,0.3)" />
          <rect x="18" y="18" width="12" height="12" rx="3" fill="rgba(64,158,255,0.5)" />
        </svg>
        <span class="logo-text">LowCode</span>
      </div>
    </div>

    <div class="toolbar-center">
      <NButtonGroup>
        <NButton
          :type="store.previewMode ? 'primary' : 'default'"
          size="small"
          @click="store.togglePreview()"
        >
          <template #icon>
            <EyeOutline v-if="!store.previewMode" :size="16" />
            <BuildOutline v-else :size="16" />
          </template>
          {{ store.previewMode ? '编辑' : '预览' }}
        </NButton>
        <NButton
          size="small"
          :disabled="store.previewMode"
          @click="store.toggleEventPanel()"
        >
          <template #icon>
            <GitNetworkOutline :size="16" />
          </template>
          事件绑定
        </NButton>
        <NButton
          size="small"
          :disabled="store.previewMode"
          @click="store.toggleDataSourcePanel()"
        >
          <template #icon>
            <ServerOutline :size="16" />
          </template>
          数据源
        </NButton>
      </NButtonGroup>
    </div>

    <div class="toolbar-right">
      <span class="component-count" v-if="!store.previewMode">
        组件：{{ store.components.length }}
      </span>
      <NButton
        size="small"
        type="error"
        text
        :disabled="store.previewMode"
        @click="handleClear"
      >
        <template #icon>
          <TrashOutline :size="16" />
        </template>
        清空
      </NButton>
    </div>
  </header>
</template>

<script setup lang="ts">
import { NButton, NButtonGroup } from 'naive-ui'
import {
  EyeOutline,
  BuildOutline,
  GitNetworkOutline,
  ServerOutline,
  TrashOutline,
} from '@vicons/ionicons5'
import { useEditorStore } from '@/stores/editor'

const store = useEditorStore()

function handleClear(): void {
  store.clearCanvas()
}
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  min-height: 46px;
  padding: 0 16px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  user-select: none;
  z-index: 10;
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  filter: drop-shadow(0 0 4px rgba(64, 158, 255, 0.4));
}

.logo-text {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, #409eff, #80b8ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.toolbar-center {
  gap: 4px;
}

.toolbar-right {
  gap: 12px;
}

.component-count {
  font-size: 12px;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
