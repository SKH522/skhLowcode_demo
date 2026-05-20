import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import type {
  ComponentInstance,
  ComponentType,
  EventBinding,
  DataSource,
  DataBinding,
} from '@/types/editor'
import { COMPONENT_TEMPLATES } from '@/types/editor'

export const useEditorStore = defineStore('editor', () => {
  // ==================== 状态 ====================
  const components = ref<ComponentInstance[]>([])
  const selectedId = ref<string | null>(null)
  const eventBindings = ref<EventBinding[]>([])
  const dataSources = ref<DataSource[]>([])
  const previewMode = ref<boolean>(false)
  const showEventPanel = ref<boolean>(false)
  const showDataSourcePanel = ref<boolean>(false)

  // ==================== 计算属性 ====================
  const selectedComponent = computed<ComponentInstance | null>(() => {
    if (!selectedId.value) return null
    return components.value.find((c) => c.id === selectedId.value) ?? null
  })

  const componentTemplates = computed(() => COMPONENT_TEMPLATES)

  // ==================== 方法 ====================

  /** 根据类型查找模板 */
  function findTemplate(type: ComponentType) {
    return COMPONENT_TEMPLATES.find((t) => t.type === type)
  }

  /** 添加组件到画布 */
  function addComponent(type: ComponentType, x: number, y: number): string {
    const template = findTemplate(type)
    if (!template) return ''

    const id = uuidv4()
    const instance: ComponentInstance = {
      id,
      type: template.type,
      label: template.label,
      props: { ...template.defaultProps },
      style: { ...template.defaultStyle },
      x,
      y,
      width: template.defaultWidth,
      height: template.defaultHeight,
    }
    components.value.push(instance)
    selectedId.value = id
    return id
  }

  /** 更新组件属性 */
  function updateComponent(
    id: string,
    changes: Partial<ComponentInstance>
  ): void {
    const idx = components.value.findIndex((c) => c.id === id)
    if (idx === -1) return
    components.value[idx] = { ...components.value[idx], ...changes }
  }

  /** 更新组件 props */
  function updateComponentProps(id: string, key: string, value: any): void {
    const comp = components.value.find((c) => c.id === id)
    if (!comp) return
    comp.props = { ...comp.props, [key]: value }
  }

  /** 更新组件 style */
  function updateComponentStyle(id: string, key: string, value: any): void {
    const comp = components.value.find((c) => c.id === id)
    if (!comp) return
    comp.style = { ...comp.style, [key]: value }
  }

  /** 设置组件数据绑定 */
  function setComponentDataBinding(id: string, binding: DataBinding | undefined): void {
    const comp = components.value.find((c) => c.id === id)
    if (!comp) return
    comp.dataBinding = binding
  }

  /** 删除组件 */
  function removeComponent(id: string): void {
    components.value = components.value.filter((c) => c.id !== id)
    // 清理相关的事件绑定
    eventBindings.value = eventBindings.value.filter(
      (eb) => eb.sourceId !== id && eb.targetId !== id
    )
    if (selectedId.value === id) {
      selectedId.value = null
    }
  }

  /** 选中组件 */
  function selectComponent(id: string | null): void {
    selectedId.value = id
  }

  /** 移动组件 */
  function moveComponent(id: string, x: number, y: number): void {
    const comp = components.value.find((c) => c.id === id)
    if (!comp) return
    comp.x = Math.max(0, x)
    comp.y = Math.max(0, y)
  }

  /** 添加事件绑定 */
  function addEventBinding(binding: Omit<EventBinding, 'id'>): string {
    // 验证源组件和目标组件存在
    const sourceExists = components.value.some((c) => c.id === binding.sourceId)
    const targetExists = components.value.some((c) => c.id === binding.targetId)
    if (!sourceExists) {
      console.warn('[addEventBinding] 源组件不存在:', binding.sourceId)
      return ''
    }
    if (!targetExists) {
      console.warn('[addEventBinding] 目标组件不存在:', binding.targetId)
      return ''
    }
    const id = uuidv4()
    const full: EventBinding = { ...binding, id }
    eventBindings.value.push(full)
    return id
  }

  /** 删除事件绑定 */
  function removeEventBinding(id: string): void {
    eventBindings.value = eventBindings.value.filter((eb) => eb.id !== id)
  }

  /** 添加数据源 */
  function addDataSource(name: string, value: any = ''): string {
    const id = uuidv4()
    dataSources.value.push({ id, name, value })
    return id
  }

  /** 更新数据源值 */
  function updateDataSource(id: string, value: any): void {
    const ds = dataSources.value.find((d) => d.id === id)
    if (!ds) return
    ds.value = value
  }

  /** 删除数据源 */
  function removeDataSource(id: string): void {
    dataSources.value = dataSources.value.filter((d) => d.id !== id)
    // 清理引用该数据源的组件绑定
    components.value.forEach((comp) => {
      if (comp.dataBinding?.sourceId === id) {
        comp.dataBinding = undefined
      }
    })
  }

  /** 获取数据源当前值 */
  function getDataSourceValue(id: string): any {
    const ds = dataSources.value.find((d) => d.id === id)
    return ds?.value ?? undefined
  }

  /** 触发事件 —— 核心联动逻辑 */
  function triggerEvent(sourceId: string, event: string): void {
    const bindings = eventBindings.value.filter(
      (eb) => eb.sourceId === sourceId && eb.event === event
    )

    for (const binding of bindings) {
      const target = components.value.find((c) => c.id === binding.targetId)
      if (!target) continue

      switch (binding.action) {
        case 'updateText': {
          const text = binding.payload?.text ?? ''
          target.props = { ...target.props, text }
          break
        }
        case 'updateStyle': {
          const styleKey = binding.payload?.styleKey ?? ''
          const styleValue = binding.payload?.styleValue ?? ''
          if (styleKey) {
            target.style = { ...target.style, [styleKey]: styleValue }
          }
          break
        }
        case 'updateDataSource': {
          const dsId = binding.payload?.dataSourceId ?? ''
          const dsValue = binding.payload?.value ?? ''
          if (dsId) {
            updateDataSource(dsId, dsValue)
          }
          break
        }
        case 'setComponentProp': {
          const propKey = binding.payload?.propKey ?? 'text'
          const useSourceValue = binding.payload?.useSourceValue ?? false

          let propValue: any
          if (useSourceValue) {
            // 优先使用指定的取值组件，否则回退到源组件
            const valueCompId = binding.payload?.valueSourceId || sourceId
            const valueComp = components.value.find(c => c.id === valueCompId)
            propValue = valueComp
              ? (valueComp.props.value ?? valueComp.props.text ?? '')
              : ''
          } else {
            propValue = binding.payload?.propValue ?? ''
          }

          target.props = { ...target.props, [propKey]: propValue }
          break
        }
      }
    }
  }

  /** 获取组件运行时值 */
  function getComponentRuntimeValue(id: string): any {
    const comp = components.value.find((c) => c.id === id)
    if (!comp) return undefined
    return comp.props.value ?? comp.props.text ?? ''
  }

  /** 解析数据绑定值 */
  function resolveBindingValue(comp: ComponentInstance): any {
    if (!comp.dataBinding) return undefined
    const ds = dataSources.value.find(
      (d) => d.id === comp.dataBinding!.sourceId
    )
    if (!ds) return undefined
    return ds.value
  }

  /** 切换预览模式 */
  function togglePreview(): void {
    previewMode.value = !previewMode.value
    if (previewMode.value) {
      selectedId.value = null
      showEventPanel.value = false
      showDataSourcePanel.value = false
    }
  }

  /** 切换事件面板 */
  function toggleEventPanel(): void {
    showEventPanel.value = !showEventPanel.value
  }

  /** 切换数据源面板 */
  function toggleDataSourcePanel(): void {
    showDataSourcePanel.value = !showDataSourcePanel.value
  }

  /** 清空画布 */
  function clearCanvas(): void {
    components.value = []
    selectedId.value = null
    eventBindings.value = []
    dataSources.value = []
  }

  return {
    // 状态
    components,
    selectedId,
    eventBindings,
    dataSources,
    previewMode,
    showEventPanel,
    showDataSourcePanel,
    // 计算属性
    selectedComponent,
    componentTemplates,
    // 方法
    addComponent,
    updateComponent,
    updateComponentProps,
    updateComponentStyle,
    setComponentDataBinding,
    removeComponent,
    selectComponent,
    moveComponent,
    addEventBinding,
    removeEventBinding,
    addDataSource,
    updateDataSource,
    removeDataSource,
    getDataSourceValue,
    triggerEvent,
    resolveBindingValue,
    getComponentRuntimeValue,
    togglePreview,
    toggleEventPanel,
    toggleDataSourcePanel,
    clearCanvas,
  }
})
