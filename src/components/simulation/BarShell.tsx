interface BarShellProps {
  icon: React.ComponentType<{ size?: number; className?: string }>
  iconSize?: number
  label: string
  barWidth: number
  barHeight: number
  hoverX: number | null
  children: React.ReactNode
}

export function BarShell({ icon: Icon, iconSize = 14, label, barWidth, barHeight, hoverX, children }: BarShellProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-[60px] sm:w-[70px] shrink-0 flex items-center gap-1.5 text-muted-foreground">
        <Icon size={iconSize} className="shrink-0" />
        <span className="font-medium truncate">{label}</span>
      </span>
      <svg
        width="100%"
        height={barHeight}
        viewBox={`-8 0 ${barWidth + 16} ${barHeight}`}
        preserveAspectRatio="none"
        className="flex-1"
        data-comfort-bar
        style={{ pointerEvents: 'none' }}
      >
        <rect
          x={-8}
          y={barHeight / 2 - 0.5}
          width={barWidth + 16}
          height={1}
          fill="var(--border)"
        />
        {children}
        {hoverX !== null && (
          <line
            x1={hoverX}
            y1={0}
            x2={hoverX}
            y2={barHeight}
            stroke="var(--muted-foreground)"
            strokeWidth={1}
            strokeOpacity={0.5}
            strokeDasharray="2 2"
          />
        )}
      </svg>
    </div>
  )
}
