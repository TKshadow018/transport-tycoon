export default function ShowCompetitorsWindow({
  competitorOperations,
  selectedCompetitor,
  onSelectCompetitor,
  formatMoney,
}) {
  return (
    <>
      <h3 className="vehicle-list-title">Competitor Operations</h3>
      <p>Total competitors shown: {competitorOperations.companyRows.length}</p>

      {competitorOperations.companyRows.length === 0 ? (
        <p className="empty-text">No competitor data available.</p>
      ) : (
        <>
          <div className="competitor-logo-grid">
            {competitorOperations.companyRows.map((company) => {
              const isActive = selectedCompetitor?.id === company.id
              return (
                <button
                  key={company.id}
                  type="button"
                  className={`competitor-logo-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectCompetitor(String(company.id))}
                  title={company.companyName}
                >
                  <img src={company.logo} alt={`${company.companyName} logo`} className="competitor-logo" />
                </button>
              )
            })}
          </div>

          {selectedCompetitor ? (
            <div className="vehicle-card">
              <strong>{selectedCompetitor.companyName} operated routes</strong>
              <span>
                Fixed fare multiplier for this company: {selectedCompetitor.operations[0]?.companyMultiplier?.toFixed(3) || '1.000'}x
              </span>
              {selectedCompetitor.operations.length === 0 ? (
                <span className="empty-text">No active routes assigned for this company.</span>
              ) : (
                <div className="traffic-table-wrap">
                  <table className="traffic-table">
                    <thead>
                      <tr>
                        <th>Route Category</th>
                        <th>Route</th>
                        <th>Road Type</th>
                        <th>Buses</th>
                        <th>Base Price</th>
                        <th>Actual Ticket Fee</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCompetitor.operations.map((operation, index) => (
                        <tr key={`${selectedCompetitor.id}-${operation.routeId}-${index}`}>
                          <td>{operation.categoryLabel}</td>
                          <td>{operation.fromName} {' -> '} {operation.toName}</td>
                          <td>{operation.roadType}</td>
                          <td>{operation.busCount}</td>
                          <td>{formatMoney(operation.baseTicketFee)}</td>
                          <td>{formatMoney(operation.actualTicketFee)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </>
      )}
    </>
  )
}
