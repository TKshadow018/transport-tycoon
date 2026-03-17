export default function BuildBusStopWindow({
  formatMoney,
  busStopBaseCost,
  busStopDivisionExtra,
  busStopTouristExtra,
  busStopCapitalExtra,
  eligibleBusStopNodeIds,
  areaById,
  busStops,
  cash,
  onBuildBusStop,
  busStopStatusMessage,
}) {
  function getNodeCost(area) {
    if (!area) return 0

    let cost = busStopBaseCost
    if (area.isDivision) cost += busStopDivisionExtra
    if (area.isMajorTouristAttraction) cost += busStopTouristExtra
    if (area.isCapital) cost += busStopCapitalExtra
    return cost
  }

  return (
    <>
      <h3 className="vehicle-list-title">Build Bus Stop</h3>
      <p>Bus stops can be built only on nodes from routes where permit has been obtained.</p>
      <p>
        Pricing: base {formatMoney(busStopBaseCost)}, +{formatMoney(busStopDivisionExtra)} division,
        +{formatMoney(busStopTouristExtra)} tourist, +{formatMoney(busStopCapitalExtra)} capital.
      </p>

      {eligibleBusStopNodeIds.length === 0 ? (
        <p className="empty-text">No eligible node yet. Obtain at least one route permit first.</p>
      ) : (
        <>
          <div className="office-staff-grid">
            {eligibleBusStopNodeIds.map((nodeId) => {
              const area = areaById.get(nodeId)
              const alreadyBuilt = busStops.some((busStop) => busStop.nodeId === nodeId)
              const nodeCost = getNodeCost(area)
              const isAffordable = cash >= nodeCost

              return (
                <article key={nodeId} className="vehicle-card staff-card">
                  <div className="staff-card-content">
                    <strong>{area?.name || `#${nodeId}`}</strong>
                    <span>
                      Cost: {formatMoney(nodeCost)}
                      {area?.isDivision ? ' [division]' : ''}
                      {area?.isMajorTouristAttraction ? ' [tourist]' : ''}
                      {area?.isCapital ? ' [capital]' : ''}
                    </span>
                    {alreadyBuilt ? <span className="empty-text">Already has bus stop</span> : null}
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={alreadyBuilt || !isAffordable}
                      onClick={() => onBuildBusStop(String(nodeId))}
                    >
                      {alreadyBuilt ? 'Built' : 'Build Here'}
                    </button>
                    {!alreadyBuilt && !isAffordable ? (
                      <span className="form-error">Insufficient cash for this node.</span>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}

      {busStopStatusMessage ? <p className="empty-text">{busStopStatusMessage}</p> : null}

      <h3 className="vehicle-list-title">Built Bus Stops</h3>
      {busStops.length === 0 ? (
        <p className="empty-text">No bus stops built yet.</p>
      ) : (
        <ul className="permit-list">
          {busStops.map((busStop) => (
            <li key={busStop.id} className="vehicle-card">
              <strong>{busStop.nodeName}</strong>
              <span>Construction Cost: {formatMoney(busStop.cost)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
