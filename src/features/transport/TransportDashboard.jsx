import { gameConfig } from '../../game/config/gameConfig.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function TransportDashboard({ gameState }) {
  return (
    <section className="panel">
      <h2>Game Snapshot</h2>
      <ul className="stats-list">
        <li>Starting cash: {formatCurrency(gameState.cash)}</li>
        <li>Starting city: {gameState.homeCity}</li>
        <li>Simulation tick: {gameConfig.tickMs} ms</li>
      </ul>
    </section>
  )
}

export default TransportDashboard
