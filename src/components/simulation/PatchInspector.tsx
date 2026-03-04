import { useRef } from 'react'
import type { Patch } from '#/lib/simulation/types'
import { Card, CardHeader, CardTitle, CardContent } from '#/components/ui/card'
import { InfoRow } from '#/components/simulation/PanelCard'

interface PatchInspectorProps {
  patch: Patch | null
}

export function PatchInspector({ patch }: PatchInspectorProps) {
  const lastPatchRef = useRef<Patch | null>(null)
  if (patch) lastPatchRef.current = patch

  const display = patch ?? lastPatchRef.current
  const hasDetails = display ? (display.isPath || display.landuse !== 'neutral') : false
  const isVisible = patch !== null

  return (
    <Card className="p-0 gap-0 text-sm transition-all duration-200">
      {/* Placeholder — visible when no patch */}
      <div
        className="grid transition-[grid-template-rows,opacity] duration-200"
        style={{ gridTemplateRows: isVisible ? '0fr' : '1fr' }}
      >
        <div className="overflow-hidden">
          <p className="p-3 md:p-4 text-muted-foreground">
            Hover or click a patch to inspect
          </p>
        </div>
      </div>

      {/* Details — visible when patch exists */}
      <div
        className="grid transition-[grid-template-rows,opacity] duration-200"
        style={{
          gridTemplateRows: isVisible ? '1fr' : '0fr',
          opacity: isVisible ? 1 : 0,
        }}
      >
        <div className="overflow-hidden">
          {display && (
            <>
              <CardHeader className="p-3 md:p-4 pb-0">
                <CardTitle className="text-sm">
                  Patch ({display.x}, {display.y})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 md:p-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                  <InfoRow label="Landuse" value={display.landuse} />
                  <InfoRow label="On Path" value={boolStr(display.isPath)} />
                  <InfoRow label="Is Sidewalk" value={boolStr(display.isSidewalk)} />

                  {/* Extra details — animated expand/collapse */}
                  <div
                    className="grid col-span-full grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 transition-[grid-template-rows,opacity] duration-200"
                    style={{
                      gridTemplateRows: hasDetails ? '1fr' : '0fr',
                      opacity: hasDetails ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden grid grid-cols-1 sm:grid-cols-2 col-span-full gap-x-4 gap-y-1">
                      <InfoRow label="High Traffic" value={boolStr(display.highTraffic)} />
                      <InfoRow label="Big Road" value={boolStr(display.bigRoad)} />
                      <InfoRow label="Bldg Shadow" value={boolStr(display.highBuildingShadow)} />
                      <InfoRow label="Traffic Light" value={boolStr(display.hasTrafficLight)} />
                      <InfoRow label="Median" value={boolStr(display.median)} />
                      <InfoRow label="Complex" value={boolStr(display.complexCrossing)} />
                      <InfoRow label="Noise" value={String(display.comfortNoiseLevel)} />
                      <InfoRow label="Sun" value={String(display.comfortSunExposureLevel)} />
                      <InfoRow label="Air" value={String(display.comfortAirLevel)} />
                      <InfoRow label="Crowd" value={String(display.comfortCrowdLevel)} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </div>
      </div>
    </Card>
  )
}

function boolStr(v: boolean): string {
  return v ? 'Yes' : 'No'
}
