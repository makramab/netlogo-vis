import { Card, CardHeader, CardTitle, CardContent } from '#/components/ui/card'
import { cn } from '#/lib/utils'

interface PanelCardProps {
  title: string
  children: React.ReactNode
  className?: string
}

export function PanelCard({ title, children, className }: PanelCardProps) {
  return (
    <Card className={cn("p-0 gap-0 text-sm", className)}>
      <CardHeader className="p-3 md:p-4 pb-0">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-4 pt-2">
        {children}
      </CardContent>
    </Card>
  )
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono">{value}</span>
    </>
  )
}
