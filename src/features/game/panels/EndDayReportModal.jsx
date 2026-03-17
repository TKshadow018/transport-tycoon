export default function EndDayReportModal({ isOpen, dailyTripReport, formatMoney, onClose }) {
  if (!isOpen || !dailyTripReport) {
    return null
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="End day trip report">
      <div className="modal-card logo-placement-modal">
        <div className="modal-header">
          <h3>End Day Report (Day {dailyTripReport.day})</h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            Close
          </button>
        </div>
        <p>
          Total passengers: {dailyTripReport.totalPassengers} | Total income: {formatMoney(dailyTripReport.totalIncome)} | Abandoned trips:{' '}
          {dailyTripReport.abandonedTrips}
        </p>
        {dailyTripReport.entries.length === 0 ? (
          <p className="empty-text">No trips were configured for this day.</p>
        ) : (
          <div className="traffic-table-wrap">
            <table className="traffic-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Trip</th>
                  <th>Run</th>
                  <th>Status</th>
                  <th>Passenger</th>
                  <th>Ticket Price</th>
                  <th>Income</th>
                </tr>
              </thead>
              <tbody>
                {dailyTripReport.entries.map((row) => (
                  <tr key={row.id}>
                    <td>{row.serial}</td>
                    <td>{row.routeLabel}</td>
                    <td>{row.runLabel}</td>
                    <td>{row.status}</td>
                    <td>{row.passengerCount}</td>
                    <td>{formatMoney(row.ticketPrice)}</td>
                    <td>{formatMoney(row.income)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
