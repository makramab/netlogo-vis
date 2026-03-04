import { createFileRoute } from '@tanstack/react-router'
import { SimulationPage } from '#/components/simulation/SimulationPage'

export const Route = createFileRoute('/simulation')({
  component: SimulationPage,
})
