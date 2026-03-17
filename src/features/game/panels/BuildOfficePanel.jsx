import BangladeshRoadMap from '../BangladeshRoadMap.jsx'

export default function BuildOfficePanel({
  officeState,
  setOfficeState,
  orderedAreas,
  areaById,
  currentOfficeUpgrade,
  currentDepotUpgrade,
  currentOilFacilityUpgrade,
  nextOfficeUpgrade,
  nextDepotUpgrade,
  nextOilFacilityUpgrade,
  fuelStorageCapacity,
  depotCapacity,
  totalParkingCapacity,
  totalVehicleHoldingCapacity,
  selectedParkingAreaId,
  setSelectedParkingAreaId,
  selectedParkingSizeTierId,
  setSelectedParkingSizeTierId,
  parkingSizeOptions,
  parkingBuildPreview,
  selectedParkingArea,
  cash,
  selectedAreaParkingFacility,
  infrastructureMapMarkers,
  purchasedPermitRoutePaths,
  formatMoney,
  onBuildOrUpgradeOffice,
  onBuildOrUpgradeDepot,
  onBuildOrUpgradeOilFacility,
  onBuildOrUpgradeParking,
}) {
  return (
    <section className="map-panel">
      <div className="panel-card">
        <h2>Build Office</h2>
        <p>Choose a head-office district and grow Office, Depot, and Fuel Tank through level-based upgrades.</p>

        <div className="office-build-grid">
          <article className="vehicle-card office-build-card">
            <strong>1. Office Building</strong>
            <label htmlFor="office-spot" className="panel-input-label">
              Office Spot
            </label>
            <select
              id="office-spot"
              className="panel-select"
              value={officeState.spotId}
              onChange={(event) =>
                setOfficeState((prev) => ({
                  ...prev,
                  spotId: event.target.value,
                }))
              }
              disabled={officeState.officeLevel > 0}
            >
              <option value="">Select district</option>
              {orderedAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
            <span>
              Location: {officeState.spotId ? areaById.get(Number(officeState.spotId))?.name || 'Selected district' : 'Not selected'}
            </span>
            <span>
              Current: {currentOfficeUpgrade ? `Level ${currentOfficeUpgrade.level} - ${currentOfficeUpgrade.name}` : 'Not built'}
            </span>
            <span>
              Type: {currentOfficeUpgrade?.buildingType || 'No building yet'}
            </span>
            <span>
              Next: {nextOfficeUpgrade ? `Level ${nextOfficeUpgrade.level} (${formatMoney(nextOfficeUpgrade.cost)})` : 'MAX'}
            </span>

            <div className="logo-placement-actions">
              <button
                type="button"
                className="primary-btn"
                disabled={!officeState.spotId || !nextOfficeUpgrade || cash < (nextOfficeUpgrade?.cost || 0)}
                onClick={onBuildOrUpgradeOffice}
              >
                {officeState.officeLevel === 0 ? 'Build Office' : 'Upgrade Office'}
              </button>
            </div>
          </article>

          <article className="vehicle-card office-build-card">
            <strong>2. Depot</strong>
            <span>
              Current: {currentDepotUpgrade ? `Level ${currentDepotUpgrade.level} - ${currentDepotUpgrade.name}` : 'Not built'}
            </span>
            <span>Capacity: {depotCapacity} cars</span>
            <span>
              Next: {nextDepotUpgrade ? `Level ${nextDepotUpgrade.level} (${formatMoney(nextDepotUpgrade.cost)})` : 'MAX'}
            </span>

            <div className="logo-placement-actions">
              <button
                type="button"
                className="primary-btn"
                disabled={
                  !officeState.spotId ||
                  officeState.officeLevel === 0 ||
                  !nextDepotUpgrade ||
                  cash < (nextDepotUpgrade?.cost || 0)
                }
                onClick={onBuildOrUpgradeDepot}
              >
                {officeState.depotLevel === 0 ? 'Build Depot' : 'Upgrade Depot'}
              </button>
            </div>
          </article>

          <article className="vehicle-card office-build-card">
            <strong>3. Oil Facility</strong>
            <span>
              Current: {currentOilFacilityUpgrade ? `Level ${currentOilFacilityUpgrade.level} - ${currentOilFacilityUpgrade.name}` : 'Not built'}
            </span>
            <span>Storage: {fuelStorageCapacity.toLocaleString()} L</span>
            <span>
              Next: {nextOilFacilityUpgrade ? `Level ${nextOilFacilityUpgrade.level} (${formatMoney(nextOilFacilityUpgrade.cost)})` : 'MAX'}
            </span>

            <div className="logo-placement-actions">
              <button
                type="button"
                className="primary-btn"
                disabled={
                  !officeState.spotId ||
                  officeState.officeLevel === 0 ||
                  !nextOilFacilityUpgrade ||
                  cash < (nextOilFacilityUpgrade?.cost || 0)
                }
                onClick={onBuildOrUpgradeOilFacility}
              >
                {officeState.oilFacilityLevel === 0 ? 'Build Fuel Tank' : 'Upgrade Fuel Tank'}
              </button>
            </div>
          </article>
        </div>

        <div className="vehicle-card">
          <strong>Parking Infrastructure</strong>
          <span>Parking Capacity: {totalParkingCapacity} cars</span>
          <span>Total Vehicle Holding Capacity: {totalVehicleHoldingCapacity} cars</span>

          <label htmlFor="parking-area" className="panel-input-label">
            Parking Area
          </label>
          <select
            id="parking-area"
            className="panel-select"
            value={selectedParkingAreaId}
            onChange={(event) => setSelectedParkingAreaId(event.target.value)}
            disabled={officeState.officeLevel === 0}
          >
            <option value="">Select district</option>
            {orderedAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>

          <label htmlFor="parking-size" className="panel-input-label">
            Parking Size
          </label>
          <select
            id="parking-size"
            className="panel-select"
            value={selectedParkingSizeTierId}
            onChange={(event) => setSelectedParkingSizeTierId(event.target.value)}
          >
            {parkingSizeOptions.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.label} ({tier.capacity} cars)
              </option>
            ))}
          </select>

          {parkingBuildPreview && selectedParkingArea ? (
            <span>
              Parking action: {parkingBuildPreview.mode === 'upgrade' ? 'Upgrade' : 'Build'} at {selectedParkingArea.name} for {formatMoney(parkingBuildPreview.cost)}
            </span>
          ) : null}

          <div className="logo-placement-actions">
            <button
              type="button"
              className="primary-btn"
              disabled={
                officeState.officeLevel === 0 ||
                !selectedParkingAreaId ||
                !parkingBuildPreview ||
                parkingBuildPreview.mode === 'none' ||
                cash < (parkingBuildPreview?.cost || 0)
              }
              onClick={onBuildOrUpgradeParking}
            >
              {selectedAreaParkingFacility ? 'Upgrade Parking' : 'Build Parking'}
            </button>
          </div>
        </div>

        <BangladeshRoadMap
          embedded
          title="Infrastructure Map"
          locationMarkers={infrastructureMapMarkers}
          highlightedRouteNodePaths={purchasedPermitRoutePaths}
          showRoadsByDefault={false}
          showRoadLegend={false}
          showAreaNodes={false}
        />
      </div>
    </section>
  )
}
