import { useEffect, useMemo, useState } from 'react'
import BangladeshRoadMap from '../../game/BangladeshRoadMap.jsx'

export default function RoutePermitWindow({
  routePermitBlockedWeek,
  currentWeek,
  routePermitStatusMessage,
  isApplyingPermit,
  setRoutePermitStatusMessage,
  setIsApplyingPermit,
  permitFromId,
  permitToId,
  setPermitFromId,
  setPermitToId,
  orderedAreas,
  estimatedPermit,
  formatMoney,
  areaById,
  competitorOperations,
  handleApplyRoutePermit,
  cash,
  obtainedRoutePermits,
}) {
  const [filterNodeOneId, setFilterNodeOneId] = useState('')
  const [filterNodeTwoId, setFilterNodeTwoId] = useState('')
  const [appliedNodeFilter, setAppliedNodeFilter] = useState({ nodeOneId: '', nodeTwoId: '' })
  const [selectedObtainedPermitId, setSelectedObtainedPermitId] = useState('')

  function applySelectedNodeFilter() {
    setAppliedNodeFilter({
      nodeOneId: filterNodeOneId,
      nodeTwoId: filterNodeTwoId,
    })
  }

  function showAllPermits() {
    setFilterNodeOneId('')
    setFilterNodeTwoId('')
    setAppliedNodeFilter({ nodeOneId: '', nodeTwoId: '' })
  }

  const filteredObtainedPermits = useMemo(() => {
    const selectedNodeOne = appliedNodeFilter.nodeOneId ? Number(appliedNodeFilter.nodeOneId) : null
    const selectedNodeTwo = appliedNodeFilter.nodeTwoId ? Number(appliedNodeFilter.nodeTwoId) : null

    return obtainedRoutePermits.filter((permit) => {
      const permitNodePath = (permit.nodePath || []).map((nodeId) => Number(nodeId))
      const permitFromId = Number(permit.fromId)
      const permitToId = Number(permit.toId)

      // If both nodes are selected, show only the exact route pair in either direction.
      if (selectedNodeOne && selectedNodeTwo) {
        return (
          (permitFromId === selectedNodeOne && permitToId === selectedNodeTwo) ||
          (permitFromId === selectedNodeTwo && permitToId === selectedNodeOne)
        )
      }

      if (selectedNodeOne) {
        return permitNodePath.includes(selectedNodeOne)
      }

      if (selectedNodeTwo) {
        return permitNodePath.includes(selectedNodeTwo)
      }

      return true
    })
  }, [appliedNodeFilter, obtainedRoutePermits])

  useEffect(() => {
    if (filteredObtainedPermits.length === 0) {
      setSelectedObtainedPermitId('')
      return
    }

    const hasSelection = filteredObtainedPermits.some((permit) => permit.id === selectedObtainedPermitId)
    if (!hasSelection) {
      setSelectedObtainedPermitId(filteredObtainedPermits[0].id)
    }
  }, [filteredObtainedPermits, selectedObtainedPermitId])

  const selectedObtainedPermit = useMemo(
    () => filteredObtainedPermits.find((permit) => permit.id === selectedObtainedPermitId) || null,
    [filteredObtainedPermits, selectedObtainedPermitId]
  )

  const selectedPermitCompetitorOperations = useMemo(() => {
    if (!selectedObtainedPermit) {
      return []
    }

    const fromId = Number(selectedObtainedPermit.fromId)
    const toId = Number(selectedObtainedPermit.toId)

    if (!fromId || !toId || fromId === toId) {
      return []
    }

    const selectedPairKey = fromId < toId ? `${fromId}-${toId}` : `${toId}-${fromId}`

    return (competitorOperations?.routeOperations || [])
      .filter((route) => {
        const routeKey = route.fromId < route.toId ? `${route.fromId}-${route.toId}` : `${route.toId}-${route.fromId}`
        return routeKey === selectedPairKey
      })
      .map((route) => ({
        ...route,
        companies: [...route.companies].sort((left, right) => right.busCount - left.busCount),
      }))
  }, [competitorOperations, selectedObtainedPermit])

  const bottomMapNodePath = selectedObtainedPermit?.nodePath || estimatedPermit?.nodePath || []
  const shouldShowBottomMap = bottomMapNodePath.length > 1

  return (
    <>
      <div className="panel-inline-header">
        <h3 className="vehicle-list-title">Route Permits</h3>
        <button
          type="button"
          className="primary-btn"
          disabled={routePermitBlockedWeek === currentWeek}
          onClick={() => {
            setRoutePermitStatusMessage('')
            setIsApplyingPermit(true)
          }}
        >
          Apply for Route Permit
        </button>
      </div>

      {routePermitStatusMessage ? <p className="empty-text">{routePermitStatusMessage}</p> : null}
      {routePermitBlockedWeek === currentWeek ? (
        <p className="form-error">Route permit application is blocked for the current week.</p>
      ) : null}

      {isApplyingPermit ? (
        <div className="permit-form">
          <label htmlFor="office-permit-from" className="panel-input-label">From District</label>
          <select id="office-permit-from" className="panel-select" value={permitFromId} onChange={(event) => setPermitFromId(event.target.value)}>
            <option value="">Select district</option>
            {orderedAreas.map((area) => (
              <option key={area.id} value={area.id}>{area.name}</option>
            ))}
          </select>

          <label htmlFor="office-permit-to" className="panel-input-label">To District</label>
          <select id="office-permit-to" className="panel-select" value={permitToId} onChange={(event) => setPermitToId(event.target.value)}>
            <option value="">Select district</option>
            {orderedAreas.map((area) => (
              <option key={area.id} value={area.id}>{area.name}</option>
            ))}
          </select>

          {estimatedPermit ? (
            <div className="permit-estimate-box">
              <p>Estimated permit fee: {formatMoney(estimatedPermit.totalFee)}</p>
              <p>Path: {estimatedPermit.nodePath.map((nodeId) => areaById.get(nodeId)?.name).join(' -> ')}</p>

              <div className="permit-breakdown-wrap">
                <table className="traffic-table">
                  <thead>
                    <tr><th>Step</th><th>Road Fee</th><th>Node Charges</th><th>Step Total</th></tr>
                  </thead>
                  <tbody>
                    {estimatedPermit.breakdown.items.map((item) => (
                      <tr key={item.key}>
                        <td>{item.fromName} {' -> '} {item.toName} ({item.roadType})</td>
                        <td>{formatMoney(item.edgeFee)}</td>
                        <td>
                          {item.nodeCharge > 0
                            ? `${formatMoney(item.nodeCharge)}${item.nodeIsDivision ? ' [division]' : ''}${item.nodeIsCapital ? ' [capital]' : ''}${item.nodeIsTourist ? ' [tourist]' : ''}`
                            : '-'}
                        </td>
                        <td>{formatMoney(item.stepTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p>Road fees total: {formatMoney(estimatedPermit.breakdown.segmentFeeTotal)}</p>
              <p>Node charges total: {formatMoney(estimatedPermit.breakdown.nodeChargeTotal)}</p>
              <p>Grand total: {formatMoney(estimatedPermit.breakdown.totalFee)}</p>
            </div>
          ) : (
            <p className="empty-text">Choose valid from/to districts to calculate estimated fee.</p>
          )}

          <div className="logo-placement-actions">
            <button type="button" className="icon-btn" onClick={() => setIsApplyingPermit(false)}>Cancel</button>
            <button
              type="button"
              className="primary-btn"
              disabled={!estimatedPermit || !permitFromId || !permitToId || permitFromId === permitToId || estimatedPermit.totalFee > cash || routePermitBlockedWeek === currentWeek}
              onClick={handleApplyRoutePermit}
            >
              Obtain Permit
            </button>
          </div>
          {estimatedPermit && estimatedPermit.totalFee > cash ? (
            <p className="form-error">Insufficient cash to obtain this permit.</p>
          ) : null}
        </div>
      ) : null}

      <h3 className="vehicle-list-title">Obtained Route Permits</h3>
      {obtainedRoutePermits.length > 0 ? (
        <div className="permit-form">
          <label htmlFor="obtained-permit-node-one" className="panel-input-label">Node 1</label>
          <select
            id="obtained-permit-node-one"
            className="panel-select"
            value={filterNodeOneId}
            onChange={(event) => setFilterNodeOneId(event.target.value)}
          >
            <option value="">Select node</option>
            {orderedAreas.map((area) => (
              <option key={area.id} value={area.id}>{area.name}</option>
            ))}
          </select>

          <label htmlFor="obtained-permit-node-two" className="panel-input-label">Node 2</label>
          <select
            id="obtained-permit-node-two"
            className="panel-select"
            value={filterNodeTwoId}
            onChange={(event) => setFilterNodeTwoId(event.target.value)}
          >
            <option value="">Select node</option>
            {orderedAreas.map((area) => (
              <option key={area.id} value={area.id}>{area.name}</option>
            ))}
          </select>

          <div className="logo-placement-actions">
            <button type="button" className="primary-btn" onClick={applySelectedNodeFilter}>See Selected Data</button>
            <button type="button" className="icon-btn" onClick={showAllPermits}>See All</button>
            <span>
              Showing {filteredObtainedPermits.length} of {obtainedRoutePermits.length} permits
            </span>
          </div>
        </div>
      ) : null}

      {obtainedRoutePermits.length === 0 ? (
        <p className="empty-text">No route permits obtained yet.</p>
      ) : (
        <ul className="permit-list">
          {filteredObtainedPermits.map((permit) => (
            <li key={permit.id} className="vehicle-card">
              <strong>{permit.fromName} {' -> '} {permit.toName}</strong>
              <span>Fee Paid: {formatMoney(permit.totalFee)}</span>
              <span>Path: {permit.pathNames.join(' -> ')}</span>
              <div className="logo-placement-actions">
                <button
                  type="button"
                  className={selectedObtainedPermitId === permit.id ? 'primary-btn' : 'secondary-btn'}
                  onClick={() => setSelectedObtainedPermitId(permit.id)}
                >
                  {selectedObtainedPermitId === permit.id ? 'Selected Route' : 'View Competitors'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {obtainedRoutePermits.length > 0 && filteredObtainedPermits.length === 0 ? (
        <p className="empty-text">No obtained permit matches your search/filter.</p>
      ) : null}

      {selectedObtainedPermit ? (
        <div className="permit-competitor-box">
          <h3 className="vehicle-list-title">
            Competitors On {selectedObtainedPermit.fromName} {' -> '} {selectedObtainedPermit.toName}
          </h3>

          {selectedPermitCompetitorOperations.length === 0 ? (
            <p className="empty-text">No competitor operation data found for this permitted route.</p>
          ) : (
            selectedPermitCompetitorOperations.map((route) => (
              <div key={route.id} className="traffic-table-wrap">
                <table className="traffic-table">
                  <thead>
                    <tr><th colSpan={2}>{route.fromName} {' -> '} {route.toName} ({route.categoryLabel}, {route.roadType})</th></tr>
                    <tr><th>Company</th><th>Running Buses</th><th>Base Price</th><th>Actual Ticket Fee</th></tr>
                  </thead>
                  <tbody>
                    {route.companies.map((operation) => (
                      <tr key={`${route.id}-${operation.companyId}`}>
                        <td>
                          <div className="company-inline-cell">
                            {operation.logo ? <img src={operation.logo} alt={`${operation.companyName} logo`} className="company-inline-logo" /> : null}
                            <span>{operation.companyName}</span>
                          </div>
                        </td>
                        <td>{operation.busCount}</td>
                        <td>{formatMoney(route.baseTicketFee)}</td>
                        <td>{formatMoney(operation.actualTicketFee)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      ) : null}

      {shouldShowBottomMap ? (
        <div className="permit-competitor-box">
          <h3 className="vehicle-list-title">Route Map</h3>
          <BangladeshRoadMap
            highlightedRouteNodeIds={bottomMapNodePath}
            embedded
            showOnlyHighlightedRoute
            focusOnHighlightedRoute
          />
        </div>
      ) : null}
    </>
  )
}
