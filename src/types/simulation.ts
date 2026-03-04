export interface ComfortDataPoint {
  tick: number
  noise: number
  sun: number
  air: number
  crowd: number
  highTraffic: boolean
  bigRoad: boolean
  highBuildingShadow: boolean
  hasTrafficLight: boolean
  median: boolean
  complexCrossing: boolean
}

export interface MetricConfig {
  key: keyof Omit<ComfortDataPoint, 'tick'>
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
  fillOpacity: number
}

export type BooleanKey = 'highTraffic' | 'bigRoad' | 'highBuildingShadow' | 'hasTrafficLight' | 'median' | 'complexCrossing'

export interface BooleanMetricConfig {
  key: BooleanKey
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
}
