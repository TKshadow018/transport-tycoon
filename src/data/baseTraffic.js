import { areas } from './area.js'

const POPULATION_SCALE = 1_000_000_000_00

function createBaseTrafficMatrix() {
  const orderedAreas = [...areas].sort((a, b) => a.id - b.id)

  return orderedAreas.map((fromArea, fromIndex) =>
    orderedAreas.map((toArea, toIndex) => {
      if (fromIndex === toIndex) {
        return 0
      }

      const baseDemand = (fromArea.population * toArea.population) / POPULATION_SCALE
      return Math.floor(Math.max(1, Math.round(baseDemand)) * (1 + Math.random() * 0.2 - 0.1) * 100) // Add ±10% random variation
    }),
  )
}

export const baseTraffic = createBaseTrafficMatrix()

export default baseTraffic
