export default function SeeTrafficDemandWindow({
  selectedTrafficFromId,
  orderedAreas,
  trafficRows,
  onTrafficFromChange,
}) {
  return (
    <>
      <h3 className="vehicle-list-title">Traffic Demand</h3>
      <p>Select one district to see how many people want to travel to all 64 districts.</p>

      <label htmlFor="office-traffic-from-select" className="panel-input-label">
        From District
      </label>
      <select
        id="office-traffic-from-select"
        className="panel-select"
        value={selectedTrafficFromId}
        onChange={(event) => onTrafficFromChange(event.target.value)}
      >
        <option value="">Select district</option>
        {orderedAreas.map((area) => (
          <option key={area.id} value={area.id}>
            {area.name}
          </option>
        ))}
      </select>

      {selectedTrafficFromId ? (
        <div className="traffic-table-wrap">
          <table className="traffic-table">
            <thead>
              <tr>
                <th>To District</th>
                <th>Demand</th>
              </tr>
            </thead>
            <tbody>
              {trafficRows.map((row) => (
                <tr key={row.toAreaId}>
                  <td>{row.toAreaName}</td>
                  <td>{row.demand}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-text">Pick a district to view destination demand values.</p>
      )}
    </>
  )
}
