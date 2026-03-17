const TABS = [
  { key: 'addDriver', label: 'Add Driver' },
  { key: 'addHelper', label: 'Add Helper' },
  { key: 'addOfficeClerk', label: 'Add Office Clerk' },
  { key: 'finance', label: 'See Financial Data' },
  { key: 'promotion', label: 'Promote Company' },
  { key: 'buyVehicles', label: 'Buy Vehicles', availabilityKey: 'buyVehicles' },
  { key: 'getRoutePermit', label: 'Get Route Permit', availabilityKey: 'getRoutePermit' },
  { key: 'buyFuel', label: 'Buy Fuel', availabilityKey: 'buyFuel' },
  { key: 'showCompetitors', label: 'Show Competitors', availabilityKey: 'showCompetitors' },
  { key: 'seeRoadNetwork', label: 'See Road Network', availabilityKey: 'seeRoadNetwork' },
  { key: 'seeTrafficDemand', label: 'Traffic Demand', availabilityKey: 'seeTrafficDemand' },
  { key: 'showOwnedVehicles', label: 'Show Owned Vehicles', availabilityKey: 'showOwnedVehicles' },
  { key: 'contactHospitality', label: 'Contact Hotels & Restaurants', availabilityKey: 'contactHospitality' },
  { key: 'buildBusStop', label: 'Build Bus Stop', availabilityKey: 'buildBusStop' },
]

export default function ManageOfficeTabs({ manageOfficeView, actionAvailability, onSelect }) {
  return (
    <div className="office-top-tabs">
      {TABS.map((tab) => {
        const availability = tab.availabilityKey ? actionAvailability[tab.availabilityKey] : { enabled: true, reason: '' }
        return (
          <button
            key={tab.key}
            type="button"
            className={`primary-btn ${manageOfficeView === tab.key ? 'is-tab-active' : ''}`}
            disabled={!availability?.enabled}
            title={!availability?.enabled ? availability?.reason : ''}
            onClick={() => onSelect(tab.key)}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
