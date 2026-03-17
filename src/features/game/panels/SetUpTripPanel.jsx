export default function SetUpTripPanel({
  selectedTripPermitId,
  setSelectedTripPermitId,
  obtainedRoutePermits,
  selectedTripVehicleId,
  setSelectedTripVehicleId,
  vehicles,
  assignedTripVehicleIds,
  selectedTripDriverName,
  setSelectedTripDriverName,
  hiredDrivers,
  assignedTripDriverNames,
  selectedTripHelperName,
  setSelectedTripHelperName,
  hiredHelpers,
  assignedTripHelperNames,
  selectedTripPermit,
  selectedTripRoutePricingSummary,
  formatMoney,
  competitorMinTicketPrice,
  competitorMaxTicketPrice,
  averageCompetitorTicketPrice,
  tripReadiness,
  firstTripRequirementActionKey,
  handleUnlockOfficeAndGo,
  handleGoToAction,
  selectedTripPermitIdAndVehicleIdReady,
  tripFuelRequiredLitres,
  isTripSetupSelectionReady,
  tripStatusMessage,
  showTripCountStep,
  handleSetUpTrip,
  tripDurationHours,
  maxDriverWorkHours,
  maxTripsAllowedByDriverHours,
  recommendedTripsWithRest,
  tripTicketPriceInput,
  setTripTicketPriceInput,
  ROAD_TYPE_TRAVEL_HOURS,
  tripCountInput,
  setTripCountInput,
  tripFuelCost,
  setShowTripCountStep,
  handleConfirmTripSetup,
  handleEditConfiguredTrip,
  handleDeleteConfiguredTrip,
  editingTripId,
  trips,
}) {
  return (
    <section className="map-panel">
      <div className="panel-card">
        <h2>Set Up Trip</h2>
        <div className="trip-setup-grid">
          <div className="trip-setup-field">
            <label htmlFor="trip-permit" className="panel-input-label">
              Route Permit
            </label>
            <select
              id="trip-permit"
              className="panel-select"
              value={selectedTripPermitId}
              onChange={(event) => setSelectedTripPermitId(event.target.value)}
            >
              <option value="">Select permit</option>
              {obtainedRoutePermits.map((permit) => (
                <option key={permit.id} value={permit.id}>
                  {permit.fromName} {' -> '} {permit.toName}
                </option>
              ))}
            </select>
          </div>

          <div className="trip-setup-field">
            <label htmlFor="trip-vehicle" className="panel-input-label">
              Vehicle
            </label>
            <select
              id="trip-vehicle"
              className="panel-select"
              value={selectedTripVehicleId}
              onChange={(event) => setSelectedTripVehicleId(event.target.value)}
            >
              <option value="">Select vehicle</option>
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id} disabled={assignedTripVehicleIds.has(vehicle.id)}>
                  {vehicle.name} {assignedTripVehicleIds.has(vehicle.id) ? '(assigned)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="trip-setup-field">
            <label htmlFor="trip-driver" className="panel-input-label">
              Driver
            </label>
            <select
              id="trip-driver"
              className="panel-select"
              value={selectedTripDriverName}
              onChange={(event) => setSelectedTripDriverName(event.target.value)}
            >
              <option value="">Select driver</option>
              {hiredDrivers.map((driver) => (
                <option key={driver.name} value={driver.name} disabled={assignedTripDriverNames.has(driver.name)}>
                  {driver.name} {assignedTripDriverNames.has(driver.name) ? '(assigned)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="trip-setup-field">
            <label htmlFor="trip-helper" className="panel-input-label">
              Helper (Optional)
            </label>
            <select
              id="trip-helper"
              className="panel-select"
              value={selectedTripHelperName}
              onChange={(event) => setSelectedTripHelperName(event.target.value)}
            >
              <option value="">None</option>
              {hiredHelpers.map((helper) => (
                <option key={helper.name} value={helper.name} disabled={assignedTripHelperNames.has(helper.name)}>
                  {helper.name} {assignedTripHelperNames.has(helper.name) ? '(assigned)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedTripPermit ? (
          selectedTripRoutePricingSummary.hasAnyPricing ? (
            <p className="trip-competitor-range">
              Competitor ticket range on this route: Min {formatMoney(competitorMinTicketPrice)} | Max {formatMoney(competitorMaxTicketPrice)}
            </p>
          ) : (
            <p className="empty-text">No competitor pricing data found for selected route.</p>
          )
        ) : null}

        <ul className="permit-list">
          <li className={`trip-req-row ${tripReadiness.hasOffice ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasOffice ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Office</strong>
              <span>Build your office first</span>
            </div>
            {!tripReadiness.hasOffice && firstTripRequirementActionKey === 'office' && (
              <button type="button" className="trip-req-btn" onClick={handleUnlockOfficeAndGo}>
                Build Office
              </button>
            )}
          </li>
          <li className={`trip-req-row ${tripReadiness.hasDepotOrParking ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasDepotOrParking ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Depot or Parking</strong>
              <span>At least one depot or one parking facility is required</span>
            </div>
            {!tripReadiness.hasDepotOrParking && firstTripRequirementActionKey === 'storage' && (
              <button type="button" className="trip-req-btn" onClick={() => handleGoToAction('buildOffice')}>
                Build Depot/Parking
              </button>
            )}
          </li>
          <li className={`trip-req-row ${tripReadiness.hasCar ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasCar ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Vehicle</strong>
              <span>At least one vehicle must be owned</span>
            </div>
            {!tripReadiness.hasCar && firstTripRequirementActionKey === 'vehicle' && (
              <button type="button" className="trip-req-btn" onClick={() => handleGoToAction('buyVehicles')}>
                Buy Vehicles
              </button>
            )}
          </li>
          <li className={`trip-req-row ${tripReadiness.hasHiredDriver ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasHiredDriver ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Driver</strong>
              <span>At least one driver must be hired</span>
            </div>
            {!tripReadiness.hasHiredDriver && firstTripRequirementActionKey === 'driver' && (
              <button type="button" className="trip-req-btn" onClick={() => handleGoToAction('manageOffice')}>
                Hire Staff
              </button>
            )}
          </li>
          <li className={`trip-req-row ${tripReadiness.hasRoutePermit ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasRoutePermit ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Route Permit</strong>
              <span>An approved route permit is needed</span>
            </div>
            {!tripReadiness.hasRoutePermit && firstTripRequirementActionKey === 'permit' && (
              <button type="button" className="trip-req-btn" onClick={() => handleGoToAction('getRoutePermit')}>
                Get Permit
              </button>
            )}
          </li>
          <li className={`trip-req-row ${tripReadiness.hasEnoughFuel ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasEnoughFuel ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Fuel</strong>
              <span>{tripFuelRequiredLitres.toFixed(2)}L required for selected route and vehicle</span>
            </div>
            {!tripReadiness.hasEnoughFuel && !selectedTripPermitIdAndVehicleIdReady ? (
              <span className="trip-req-note">Select route permit and vehicle first.</span>
            ) : null}
            {!tripReadiness.hasEnoughFuel &&
            selectedTripPermitIdAndVehicleIdReady &&
            firstTripRequirementActionKey === 'fuel' ? (
              <button type="button" className="trip-req-btn" onClick={() => handleGoToAction('buyFuel')}>
                Buy Fuel
              </button>
            ) : null}
          </li>
          <li className={`trip-req-row ${tripReadiness.hasTwoBusStopsOnPermit ? 'is-met' : 'is-unmet'}`}>
            <span className="trip-req-icon">{tripReadiness.hasTwoBusStopsOnPermit ? '✅' : '❌'}</span>
            <div className="trip-req-text">
              <strong>Bus Stops</strong>
              <span>At least 2 bus stops on the selected permitted route</span>
            </div>
            {!tripReadiness.hasTwoBusStopsOnPermit && !isTripSetupSelectionReady ? (
              <span className="trip-req-note">Select route permit, vehicle, and driver first.</span>
            ) : null}
            {!tripReadiness.hasTwoBusStopsOnPermit &&
            isTripSetupSelectionReady &&
            firstTripRequirementActionKey === 'busStop' ? (
              <button type="button" className="trip-req-btn" onClick={() => handleGoToAction('buildBusStop')}>
                Build Bus Stop
              </button>
            ) : null}
          </li>
        </ul>

        {selectedTripPermit ? (
          selectedTripRoutePricingSummary.hasAnyPricing ? (
            <p className="trip-competitor-range">
              Route pricing note: Competitors are charging between {formatMoney(competitorMinTicketPrice)} and {formatMoney(competitorMaxTicketPrice)} (avg {formatMoney(averageCompetitorTicketPrice)}). Your selected ticket price is {Number(tripTicketPriceInput) > 0 ? formatMoney(Number(tripTicketPriceInput)) : 'not set'}.
            </p>
          ) : (
            <p className="trip-competitor-range">
              Route pricing note: No competitor pricing data found for this route. Your selected ticket price is {Number(tripTicketPriceInput) > 0 ? formatMoney(Number(tripTicketPriceInput)) : 'not set'}.
            </p>
          )
        ) : null}

        <div className="logo-placement-actions">
          <button type="button" className="primary-btn" disabled={!tripReadiness.canSetUp} onClick={handleSetUpTrip}>
            Set Up Trip
          </button>
        </div>

        {tripStatusMessage && !showTripCountStep ? <p className="empty-text">{tripStatusMessage}</p> : null}

        {showTripCountStep ? (
          <div className="trip-count-step">
            <h3 className="vehicle-list-title">Choose Number of Daily Runs</h3>
            <div className="trip-duration-info">
              <div className="trip-duration-row">
                <span>Route</span>
                <strong>{selectedTripPermit?.fromName} → {selectedTripPermit?.toName}</strong>
              </div>
              <div className="trip-duration-row">
                <span>Competitor ticket price</span>
                <strong>
                  {selectedTripRoutePricingSummary.direct
                    ? `Direct route: ${formatMoney(selectedTripRoutePricingSummary.direct.min)} - ${formatMoney(selectedTripRoutePricingSummary.direct.max)} (avg ${formatMoney(selectedTripRoutePricingSummary.direct.avg)})`
                    : 'Direct route: No competitor operates in this route'}
                </strong>
              </div>
              {selectedTripRoutePricingSummary.direct ? (
                <div className="trip-duration-row">
                  <span>Direct competitor price (A to D)</span>
                  <strong>
                    {formatMoney(selectedTripRoutePricingSummary.direct.min)} - {formatMoney(selectedTripRoutePricingSummary.direct.max)} (avg {formatMoney(selectedTripRoutePricingSummary.direct.avg)})
                  </strong>
                </div>
              ) : null}
              {selectedTripRoutePricingSummary.connected ? (
                <div className="trip-duration-row">
                  <span>Via intermediate nodes (sum of each segment)</span>
                  <strong>
                    {formatMoney(selectedTripRoutePricingSummary.connected.min)} - {formatMoney(selectedTripRoutePricingSummary.connected.max)} (avg {formatMoney(selectedTripRoutePricingSummary.connected.avg)})
                  </strong>
                </div>
              ) : null}
              <div className="trip-duration-row">
                <span>Your selected ticket price</span>
                <strong className="trip-ticket-price-row-control">
                  <input
                    id="trip-ticket-price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="panel-select trip-ticket-price-small"
                    value={tripTicketPriceInput}
                    onChange={(event) => setTripTicketPriceInput(event.target.value)}
                  />
                </strong>
              </div>
              <div className="trip-duration-row">
                <span>One-way trip duration</span>
                <strong>{tripDurationHours.toFixed(2)} hours</strong>
              </div>
              <div className="trip-duration-row">
                <span>Driver work limit</span>
                <strong>{maxDriverWorkHours} hours / day</strong>
              </div>
              <div className="trip-duration-row">
                <span>Max trips allowed</span>
                <strong>{maxTripsAllowedByDriverHours} run{maxTripsAllowedByDriverHours !== 1 ? 's' : ''}</strong>
              </div>
              <div className="trip-duration-row">
                <span>Daily recommended trips</span>
                <strong>
                  {recommendedTripsWithRest} run{recommendedTripsWithRest !== 1 ? 's' : ''} (with 30 min rest per trip)
                </strong>
              </div>
              {selectedTripPermit?.segments?.length > 0 && (
                <div className="trip-segment-breakdown">
                  {selectedTripPermit.segments.map((seg, index) => (
                    <span key={index} className="trip-segment-chip">
                      {seg.roadName || `${seg.from}→${seg.to}`} ({seg.roadType} · {ROAD_TYPE_TRAVEL_HOURS[seg.roadType] ?? 1}h)
                    </span>
                  ))}
                </div>
              )}
            </div>
            <label htmlFor="trip-count-input" className="panel-input-label">
              Number of one-way trips, combined both directions (1 – {maxTripsAllowedByDriverHours})
            </label>
            <input
              id="trip-count-input"
              type="number"
              min="1"
              max={maxTripsAllowedByDriverHours}
              className="panel-select"
              value={tripCountInput}
              onChange={(event) => setTripCountInput(event.target.value)}
            />
            <p>
              Total fuel for {tripCountInput || 1} one-way trip{Number(tripCountInput) !== 1 ? 's' : ''}: {(tripFuelRequiredLitres * (Number(tripCountInput) || 1)).toFixed(2)}L — cost {formatMoney(tripFuelCost * (Number(tripCountInput) || 1))}
            </p>
            <p className="trip-competitor-range">
              Example: 8 trips means 4 from {selectedTripPermit?.fromName} to {selectedTripPermit?.toName} and 4 back.
            </p>
            {tripStatusMessage ? <p className="empty-text">{tripStatusMessage}</p> : null}
            <div className="logo-placement-actions">
              <button type="button" className="secondary-btn" onClick={() => setShowTripCountStep(false)}>
                Back
              </button>
              <button type="button" className="primary-btn" onClick={handleConfirmTripSetup}>
                Confirm Trip
              </button>
            </div>
          </div>
        ) : null}

        <h3 className="vehicle-list-title">Configured Trips</h3>
        {trips.length === 0 ? (
          <p className="empty-text">No trip configured yet.</p>
        ) : (
          <ul className="permit-list">
            {trips.map((trip) => (
              <li key={trip.id} className="vehicle-card">
                <strong>{trip.routeLabel}</strong>
                {editingTripId === trip.id ? <span className="trip-req-note">Currently editing</span> : null}
                <span>Vehicle: {trip.vehicleName}</span>
                <span>Driver: {trip.driverName}</span>
                <span>Helper: {trip.helperName || 'None'}</span>
                <span>
                  Daily Trips: {trip.tripCount ?? 1} total ({trip.outboundTripCount ?? 1} outbound, {trip.returnTripCount ?? 0} return)
                </span>
                <span>{((trip.tripCount ?? 1) * (trip.durationHoursPerTrip ?? 0)).toFixed(1)}h total driving time</span>
                <span>Ticket Price: {formatMoney(trip.ticketPrice)}</span>
                <span>Planned Fuel Need: {trip.requiredFuel.toFixed(2)}L ({trip.fuelType})</span>
                <span>Planned Fuel Cost: {formatMoney(trip.fuelCost)}</span>
                <div className="logo-placement-actions">
                  <button type="button" className="secondary-btn" onClick={() => handleEditConfiguredTrip(trip.id)}>
                    Modify
                  </button>
                  <button type="button" className="trip-req-btn" onClick={() => handleDeleteConfiguredTrip(trip.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
