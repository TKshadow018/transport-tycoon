const SIDEBAR_ACTIONS = [
  { key: 'setUpTrip', label: 'Set Up Trip' },
  { key: 'buildOffice', label: 'Build Office' },
  { key: 'manageOffice', label: 'Manage Office' },
  { key: 'settings', label: 'Settings' },
]

function VehicleSidebar({ vehicles, activeAction, actionAvailability, onAction }) {
  function handleAction(actionKey) {
    if (!actionAvailability?.[actionKey]?.enabled) {
      return
    }

    onAction?.(actionKey)
  }

  return (
    <aside className="vehicle-sidebar">
      <div className="vehicle-sidebar-header">
        <h2>Company Operations</h2>
        <p className="sidebar-subtitle">Manage your transport business from this control panel.</p>
      </div>

      <ul className="sidebar-action-list">
        {SIDEBAR_ACTIONS.map((action) => {
          const isEnabled = actionAvailability?.[action.key]?.enabled ?? true
          const lockReason = actionAvailability?.[action.key]?.reason

          return (
          <li key={action.key}>
            <button
              type="button"
              className={`sidebar-action-btn ${activeAction === action.key ? 'is-active' : ''}`}
              disabled={!isEnabled}
              onClick={() => handleAction(action.key)}
              title={!isEnabled && lockReason ? lockReason : ''}
            >
              {action.label}
              {!isEnabled ? ' (Locked)' : ''}
            </button>
          </li>
          )
        })}
      </ul>

      <>
        <h3 className="vehicle-list-title">Owned Vehicles</h3>

        {vehicles.length === 0 ? (
          <p className="empty-text">No vehicles yet. Buy your first one.</p>
        ) : (
          <ul className="vehicle-list">
            {vehicles.map((vehicle) => (
              <li key={vehicle.id} className="vehicle-card">
                <strong>{vehicle.name}</strong>
                <span>{vehicle.type}</span>
                <span>Capacity: {vehicle.capacity} tons</span>
              </li>
            ))}
          </ul>
        )}
      </>
    </aside>
  )
}

export default VehicleSidebar
