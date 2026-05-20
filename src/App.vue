<template>
  <NConfigProvider :theme="darkTheme" :theme-overrides="themeOverrides">
    <div class="app-shell">
      <!-- 顶部工具栏 -->
      <Toolbar />

      <!-- 主体三栏布局 -->
      <div class="app-main">
        <!-- 左侧：组件库面板 -->
        <transition name="slide-left">
          <aside v-show="!store.previewMode" class="panel-left">
            <ComponentPanel />
          </aside>
        </transition>

        <!-- 中间：画布区域 -->
        <main class="canvas-area">
          <Canvas />
        </main>

        <!-- 右侧：属性面板 -->
        <transition name="slide-right">
          <aside v-show="!store.previewMode" class="panel-right">
            <PropertyPanel />
          </aside>
        </transition>
      </div>

      <!-- 事件绑定抽屉 -->
      <EventBindingPanel />

      <!-- 数据源抽屉 -->
      <DataSourcePanel />
    </div>
  </NConfigProvider>
</template>

<script setup lang="ts">
import { NConfigProvider, darkTheme } from 'naive-ui'
import type { GlobalThemeOverrides } from 'naive-ui'
import { useEditorStore } from '@/stores/editor'
import Toolbar from '@/components/Toolbar.vue'
import ComponentPanel from '@/components/ComponentPanel.vue'
import Canvas from '@/components/Canvas.vue'
import PropertyPanel from '@/components/PropertyPanel.vue'
import EventBindingPanel from '@/components/EventBindingPanel.vue'
import DataSourcePanel from '@/components/DataSourcePanel.vue'

const store = useEditorStore()

/** 主题覆写：暗色科技风，禁用绿色 */
const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#409eff',
    primaryColorHover: '#66b1ff',
    primaryColorPressed: '#337ecc',
    primaryColorSuppl: '#409eff',
    infoColor: '#409eff',
    infoColorHover: '#66b1ff',
    infoColorPressed: '#337ecc',
    successColor: '#409eff',
    successColorHover: '#66b1ff',
    successColorPressed: '#337ecc',
    warningColor: '#e6a23c',
    errorColor: '#e06060',
    bodyColor: '#0f0f1a',
    baseColor: '#1a1a2e',
    cardColor: '#1e1e32',
    modalColor: '#1a1a2e',
    popoverColor: '#1e1e32',
    borderColor: 'rgba(255,255,255,0.08)',
    dividerColor: 'rgba(255,255,255,0.06)',
    borderRadius: '8px',
    fontFamily: "'Inter','PingFang SC','Microsoft YaHei',sans-serif",
    textColor1: '#e0e0e0',
    textColor2: '#a0a0b8',
    textColor3: '#606080',
  },
  Button: {
    colorPrimary: '#409eff',
    colorHoverPrimary: '#66b1ff',
    colorPressedPrimary: '#337ecc',
    textColorPrimary: '#ffffff',
    borderPrimary: '1px solid #409eff',
    borderHoverPrimary: '1px solid #66b1ff',
    borderPressedPrimary: '1px solid #337ecc',
    rippleColorPrimary: 'transparent',
  },
  Input: {
    color: '#1a1a2e',
    colorFocus: '#1e1e32',
    border: '1px solid rgba(255,255,255,0.1)',
    borderFocus: '1px solid #409eff',
    borderHover: '1px solid rgba(255,255,255,0.15)',
    textColor: '#e0e0e0',
    placeholderColor: '#606080',
    caretColor: '#409eff',
  },
  Collapse: {
    titleTextColor: '#a0a0b8',
    dividerColor: 'rgba(255,255,255,0.06)',
    arrowColor: '#606080',
  },
  Drawer: {
    color: '#1a1a2e',
    textColor: '#e0e0e0',
  },
  Slider: {
    fill: '#409eff',
    fillHover: '#66b1ff',
  },
}
</script>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-primary);
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.panel-left {
  width: 220px;
  min-width: 220px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-right {
  width: 260px;
  min-width: 260px;
  background: var(--bg-secondary);
  border-left: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.canvas-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  background: var(--bg-primary);
  background-image:
    radial-gradient(circle, rgba(64, 158, 255, 0.03) 1px, transparent 1px);
  background-size: 24px 24px;
}

/* 面板滑入滑出动画 */
.slide-left-enter-active,
.slide-left-leave-active {
  transition: width 0.25s ease, min-width 0.25s ease, opacity 0.25s ease;
}
.slide-left-enter-from,
.slide-left-leave-to {
  width: 0 !important;
  min-width: 0 !important;
  opacity: 0;
  overflow: hidden;
}

.slide-right-enter-active,
.slide-right-leave-active {
  transition: width 0.25s ease, min-width 0.25s ease, opacity 0.25s ease;
}
.slide-right-enter-from,
.slide-right-leave-to {
  width: 0 !important;
  min-width: 0 !important;
  opacity: 0;
  overflow: hidden;
}
</style>
