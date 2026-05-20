/** 组件实例类型 */
export type ComponentType = 'text' | 'button' | 'input' | 'image' | 'container' | 'bar-chart' | 'line-chart' | 'pie-chart'

/** 画布上的组件实例 */
export interface ComponentInstance {
  id: string
  type: ComponentType
  label: string
  props: Record<string, any>
  style: Record<string, any>
  x: number
  y: number
  width: number
  height: number
  dataBinding?: DataBinding
}

/** 数据绑定配置 */
export interface DataBinding {
  sourceId: string
  property: string
  expression?: string
}

/** 事件绑定配置 */
export interface EventBinding {
  id: string
  sourceId: string
  event: string
  targetId: string
  action: string
  payload: Record<string, any>
}

/** 数据源 */
export interface DataSource {
  id: string
  name: string
  value: any
}

/** 组件库模板 */
export interface ComponentTemplate {
  type: ComponentType
  label: string
  icon: string
  category: string
  defaultWidth: number
  defaultHeight: number
  defaultProps: Record<string, any>
  defaultStyle: Record<string, any>
}

/** 事件类型 */
export type EventType = 'click' | 'change' | 'input' | 'focus' | 'blur'

/** 动作类型 */
export type ActionType = 'updateText' | 'updateStyle' | 'updateDataSource' | 'setComponentProp'

/** 默认组件模板列表 */
export const COMPONENT_TEMPLATES: ComponentTemplate[] = [
  {
    type: 'text',
    label: '文本',
    icon: 'Text',
    category: '基础组件',
    defaultWidth: 120,
    defaultHeight: 36,
    defaultProps: { text: '文本内容' },
    defaultStyle: { fontSize: 14, color: '#e0e0e0', fontWeight: 400 },
  },
  {
    type: 'button',
    label: '按钮',
    icon: 'Button',
    category: '基础组件',
    defaultWidth: 100,
    defaultHeight: 36,
    defaultProps: { text: '按钮', buttonType: 'default' },
    defaultStyle: {},
  },
  {
    type: 'input',
    label: '输入框',
    icon: 'Input',
    category: '基础组件',
    defaultWidth: 180,
    defaultHeight: 36,
    defaultProps: { placeholder: '请输入', value: '' },
    defaultStyle: {},
  },
  {
    type: 'image',
    label: '图片',
    icon: 'Image',
    category: '基础组件',
    defaultWidth: 160,
    defaultHeight: 120,
    defaultProps: { src: '', alt: '图片占位' },
    defaultStyle: { backgroundColor: '#2a2a3e', borderRadius: '4px' },
  },
  {
    type: 'container',
    label: '容器',
    icon: 'Container',
    category: '布局组件',
    defaultWidth: 240,
    defaultHeight: 160,
    defaultProps: {},
    defaultStyle: {
      backgroundColor: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '8px',
    },
  },
  {
    type: 'bar-chart',
    label: '柱状图',
    icon: 'BarChart',
    category: '图表组件',
    defaultWidth: 280,
    defaultHeight: 200,
    defaultProps: { title: '柱状图', chartType: 'bar' },
    defaultStyle: {},
  },
  {
    type: 'line-chart',
    label: '折线图',
    icon: 'TrendingUp',
    category: '图表组件',
    defaultWidth: 280,
    defaultHeight: 200,
    defaultProps: { title: '折线图', chartType: 'line' },
    defaultStyle: {},
  },
  {
    type: 'pie-chart',
    label: '饼图',
    icon: 'PieChart',
    category: '图表组件',
    defaultWidth: 220,
    defaultHeight: 200,
    defaultProps: { title: '饼图', chartType: 'pie' },
    defaultStyle: {},
  },
]

/** 可用事件列表 */
export const AVAILABLE_EVENTS: { value: EventType; label: string }[] = [
  { value: 'click', label: '点击 (click)' },
  { value: 'change', label: '变更 (change)' },
  { value: 'input', label: '输入 (input)' },
  { value: 'focus', label: '聚焦 (focus)' },
  { value: 'blur', label: '失焦 (blur)' },
]

/** 可用动作列表 */
export const AVAILABLE_ACTIONS: { value: ActionType; label: string }[] = [
  { value: 'updateText', label: '更新文本内容' },
  { value: 'updateStyle', label: '更新样式' },
  { value: 'updateDataSource', label: '更新数据源值' },
  { value: 'setComponentProp', label: '设置组件属性（支持源值注入）' },
]
