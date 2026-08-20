import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'
import type { StressLevel } from '#/lib/simulation/types'
import { getStressLabel } from '#/lib/simulation/types'
import { RELIEF_THRESHOLD, STRESS_THRESHOLD } from '#/lib/simulation/calibrated-params'
import { PanelCard } from '#/components/simulation/PanelCard'

interface StressDataPoint {
  tick: number
  stress: number
  stressLevel: StressLevel
}

interface StressChartProps {
  data: StressDataPoint[]
  currentTick: number
  onSeek: (tick: number) => void
}

export function StressChart({ data, currentTick, onSeek }: StressChartProps) {
  const handleClick = (e: { activeLabel?: string }) => {
    if (e?.activeLabel != null) {
      onSeek(Number(e.activeLabel))
    }
  }

  return (
    <PanelCard title="Stress Over Time">
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} onClick={handleClick}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="tick"
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            stroke="var(--border)"
          />
          <YAxis
            domain={[0, 2]}
            ticks={[0, 1, 2]}
            tickFormatter={getStressLabel}
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            stroke="var(--border)"
            width={50}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--card-foreground)',
              fontSize: '12px',
            }}
            labelFormatter={(label) => `Tick ${label}`}
            formatter={(value: number) => getStressLabel(value)}
          />
          <Line
            type="monotone"
            dataKey="stress"
            stroke="var(--chart-accent)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceLine
            y={STRESS_THRESHOLD}
            stroke="var(--stress-high)"
            strokeWidth={1}
            strokeDasharray="2 2"
          />
          <ReferenceLine
            y={RELIEF_THRESHOLD}
            stroke="var(--stress-relief)"
            strokeWidth={1}
            strokeDasharray="2 2"
          />
          <ReferenceLine
            x={currentTick}
            stroke="var(--stress-high)"
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        </LineChart>
      </ResponsiveContainer>
    </PanelCard>
  )
}
