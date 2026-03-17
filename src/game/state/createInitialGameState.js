import { gameConfig } from '../config/gameConfig.js'

export function createInitialGameState() {
  return {
    cash: gameConfig.initialCash,
    homeCity: gameConfig.homeCity,
    vehicles: [],
    routes: [],
  }
}
