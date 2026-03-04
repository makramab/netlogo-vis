import { createFileRoute, Link } from '@tanstack/react-router'
import { Play, MapPin } from 'lucide-react'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/')({ component: LandingPage })

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="max-w-2xl text-center">
        <div className="flex items-center justify-center gap-3 mb-6">
          <MapPin size={40} className="text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold">
            Manhattan Stress ABM
          </h1>
        </div>

        <p className="text-lg md:text-xl mb-4 text-muted-foreground">
          A pedestrian stress Agent-Based Model simulating a walking route through
          Manhattan. Watch how environmental factors like traffic, noise, crowding,
          and shade affect perceived stress levels.
        </p>

        <p className="text-sm mb-8 text-muted-foreground">
          Deterministic simulation with ~238 ticks. Pre-computed for instant playback
          with full scrubbing and step-by-step controls.
        </p>

        <Button variant="default" size="lg" asChild>
          <Link to="/simulation">
            <Play size={20} />
            Launch Simulation
          </Link>
        </Button>
      </div>
    </div>
  )
}
