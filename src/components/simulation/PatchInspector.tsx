import type { Patch } from '#/lib/simulation/types'
import { Card } from '#/components/ui/card'
import { PanelCard, InfoRow } from '#/components/simulation/PanelCard'

interface PatchInspectorProps {
  patch: Patch | null
}

export function PatchInspector({ patch }: PatchInspectorProps) {
  if (!patch) {
    return (
      <Card className="p-3 md:p-4 gap-0 text-sm text-muted-foreground">
        Hover or click a patch to inspect
      </Card>
    )
  }

  return (
    <PanelCard title={`Patch (${patch.x}, ${patch.y})`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
        <InfoRow label="Landuse" value={patch.landuse} />
        <InfoRow label="On Path" value={boolStr(patch.isPath)} />
        <InfoRow label="Is Sidewalk" value={boolStr(patch.isSidewalk)} />
        {(patch.isPath || patch.landuse !== 'neutral') && (
          <>
            <InfoRow label="High Traffic" value={boolStr(patch.highTraffic)} />
            <InfoRow label="Big Road" value={boolStr(patch.bigRoad)} />
            <InfoRow label="Bldg Shadow" value={boolStr(patch.highBuildingShadow)} />
            <InfoRow label="Traffic Light" value={boolStr(patch.hasTrafficLight)} />
            <InfoRow label="Median" value={boolStr(patch.median)} />
            <InfoRow label="Complex" value={boolStr(patch.complexCrossing)} />
            <InfoRow label="Noise" value={String(patch.comfortNoiseLevel)} />
            <InfoRow label="Sun" value={String(patch.comfortSunExposureLevel)} />
            <InfoRow label="Air" value={String(patch.comfortAirLevel)} />
            <InfoRow label="Crowd" value={String(patch.comfortCrowdLevel)} />
          </>
        )}
      </div>
    </PanelCard>
  )
}

function boolStr(v: boolean): string {
  return v ? 'Yes' : 'No'
}
