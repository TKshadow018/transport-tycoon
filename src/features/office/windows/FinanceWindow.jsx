import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export default function FinanceWindow({
  hiredOfficeClerks,
  officeFinanceSummary,
  latestDailyFinance,
  financeGraphData,
  financeTrendRows,
  formatMoney,
}) {
  if (hiredOfficeClerks.length === 0) {
    return (
      <>
        <h3 className="vehicle-list-title">Finance View</h3>
        <p className="empty-text">Hire at least one office clerk to unlock detailed finance view.</p>
      </>
    )
  }

  const trendDays = financeTrendRows.length
  const trendIncomeTotal = financeTrendRows.reduce((sum, row) => sum + (row.income || 0), 0)
  const trendCostTotal = financeTrendRows.reduce((sum, row) => sum + (row.cost || 0), 0)
  const trendNetTotal = financeTrendRows.reduce((sum, row) => sum + (row.net || 0), 0)
  const avgIncome = trendDays > 0 ? trendIncomeTotal / trendDays : 0
  const avgCost = trendDays > 0 ? trendCostTotal / trendDays : 0
  const avgNet = trendDays > 0 ? trendNetTotal / trendDays : 0
  const profitableDays = financeTrendRows.filter((row) => (row.net || 0) > 0).length
  const lossDays = financeTrendRows.filter((row) => (row.net || 0) < 0).length
  const bestDay = financeTrendRows.reduce(
    (best, row) => ((row.net || 0) > (best.net || 0) ? row : best),
    financeTrendRows[0] || { day: latestDailyFinance.day, net: latestDailyFinance.net }
  )
  const worstDay = financeTrendRows.reduce(
    (worst, row) => ((row.net || 0) < (worst.net || 0) ? row : worst),
    financeTrendRows[0] || { day: latestDailyFinance.day, net: latestDailyFinance.net }
  )
  const trendNetMargin = trendIncomeTotal > 0 ? (trendNetTotal / trendIncomeTotal) * 100 : 0
  const estimatedRunwayDays = avgNet < 0 ? Math.max(0, officeFinanceSummary.projectedWorkingCapital / Math.abs(avgNet)) : null

  return (
    <>
      <h3 className="vehicle-list-title">Finance View</h3>
      <div className="traffic-table-wrap">
        <table className="traffic-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Driver salary commitment</td><td>{formatMoney(officeFinanceSummary.driverSalary)}</td></tr>
            <tr><td>Helper salary commitment</td><td>{formatMoney(officeFinanceSummary.helperSalary)}</td></tr>
            <tr><td>Office clerk salary commitment</td><td>{formatMoney(officeFinanceSummary.officeClerkSalary)}</td></tr>
            <tr><td>Total monthly salary commitment</td><td>{formatMoney(officeFinanceSummary.monthlySalaryCommitment)}</td></tr>
            <tr><td>Estimated daily salary burn</td><td>{formatMoney(officeFinanceSummary.dailySalaryEstimate)}</td></tr>
            <tr><td>Total promotion spend</td><td>{formatMoney(officeFinanceSummary.promotionSpendTotal)}</td></tr>
            <tr><td>Fleet asset value</td><td>{formatMoney(officeFinanceSummary.vehicleAssetValue)}</td></tr>
            <tr><td>Fuel inventory value (est.)</td><td>{formatMoney(officeFinanceSummary.fuelInventoryValue)}</td></tr>
            <tr><td>Daily income (Day {latestDailyFinance.day})</td><td>{formatMoney(latestDailyFinance.income)}</td></tr>
            <tr><td>Daily cost (Day {latestDailyFinance.day})</td><td>{formatMoney(latestDailyFinance.cost)}</td></tr>
            <tr><td>Daily net income (Day {latestDailyFinance.day})</td><td>{formatMoney(latestDailyFinance.net)}</td></tr>
            <tr><td>Projected working capital</td><td>{formatMoney(officeFinanceSummary.projectedWorkingCapital)}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="traffic-table-wrap">
        <table className="traffic-table">
          <thead>
            <tr>
              <th>Trend Analytics (Last {trendDays} Days)</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Total income</td><td>{formatMoney(trendIncomeTotal)}</td></tr>
            <tr><td>Total cost</td><td>{formatMoney(trendCostTotal)}</td></tr>
            <tr><td>Total net</td><td>{formatMoney(trendNetTotal)}</td></tr>
            <tr><td>Average daily income</td><td>{formatMoney(avgIncome)}</td></tr>
            <tr><td>Average daily cost</td><td>{formatMoney(avgCost)}</td></tr>
            <tr><td>Average daily net</td><td>{formatMoney(avgNet)}</td></tr>
            <tr><td>Net margin</td><td>{trendNetMargin.toFixed(2)}%</td></tr>
            <tr><td>Profitable days</td><td>{profitableDays}</td></tr>
            <tr><td>Loss days</td><td>{lossDays}</td></tr>
            <tr><td>Best day</td><td>Day {bestDay.day} ({formatMoney(bestDay.net || 0)})</td></tr>
            <tr><td>Worst day</td><td>Day {worstDay.day} ({formatMoney(worstDay.net || 0)})</td></tr>
            <tr>
              <td>Cash runway estimate</td>
              <td>{estimatedRunwayDays === null ? 'Not burning cash on average' : `${estimatedRunwayDays.toFixed(1)} days`}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="finance-graphs-grid">
        <section className="finance-graph-card">
          <h4>Asset Graph</h4>
          {financeGraphData.assetRows.map((row) => (
            <div key={row.label} className="finance-bar-row">
              <span>{row.label}</span>
              <div className="finance-bar-track">
                <div className="finance-bar-fill" style={{ width: `${(row.value / financeGraphData.maxAssetValue) * 100}%` }} />
              </div>
              <strong>{formatMoney(row.value)}</strong>
            </div>
          ))}
        </section>

        <section className="finance-graph-card">
          <h4>Expense Mix</h4>
          <div
            className="finance-donut"
            style={{
              background: `conic-gradient(#1f77b4 0% ${(financeGraphData.expenses[0].value / financeGraphData.totalExpense) * 100}%, #ff7f0e ${(financeGraphData.expenses[0].value / financeGraphData.totalExpense) * 100}% ${((financeGraphData.expenses[0].value + financeGraphData.expenses[1].value) / financeGraphData.totalExpense) * 100}%, #2ca02c ${((financeGraphData.expenses[0].value + financeGraphData.expenses[1].value) / financeGraphData.totalExpense) * 100}% ${((financeGraphData.expenses[0].value + financeGraphData.expenses[1].value + financeGraphData.expenses[2].value) / financeGraphData.totalExpense) * 100}%, #d62728 ${((financeGraphData.expenses[0].value + financeGraphData.expenses[1].value + financeGraphData.expenses[2].value) / financeGraphData.totalExpense) * 100}% 100%)`,
            }}
          />
          <div className="finance-legend">
            {financeGraphData.expenses.map((row) => (
              <div key={row.label} className="finance-legend-item">
                <span>{row.label}</span>
                <strong>{formatMoney(row.value)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="finance-graph-card">
          <h4>Staff Distribution</h4>
          {financeGraphData.staffRows.map((row) => (
            <div key={row.label} className="finance-bar-row">
              <span>{row.label}</span>
              <div className="finance-bar-track">
                <div className="finance-bar-fill is-staff" style={{ width: `${(row.value / financeGraphData.maxStaffValue) * 100}%` }} />
              </div>
              <strong>{row.value}</strong>
            </div>
          ))}
        </section>

        <section className="finance-graph-card">
          <h4>Daily Income / Cost / Net Trend</h4>
          <div className="finance-line-graph">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={financeTrendRows} margin={{ top: 10, right: 12, left: 6, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d6e5f4" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#4a6f9a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#4a6f9a' }} tickFormatter={(value) => formatMoney(Number(value))} />
                <Tooltip labelFormatter={(label) => `Day ${label}`} formatter={(value, name) => [formatMoney(Number(value)), String(name)]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="income" name="Income" stroke="#1f77b4" strokeWidth={2.1} dot={false} />
                <Line type="monotone" dataKey="cost" name="Cost" stroke="#ff7f0e" strokeWidth={2.1} dot={false} />
                <Line type="monotone" dataKey="net" name="Net" stroke="#2ca02c" strokeWidth={2.1} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <h4 className="vehicle-list-title">Daily Ledger (Recent)</h4>
      <div className="traffic-table-wrap">
        <table className="traffic-table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Income</th>
              <th>Cost</th>
              <th>Net</th>
              <th>Margin</th>
            </tr>
          </thead>
          <tbody>
            {[...financeTrendRows]
              .sort((left, right) => right.day - left.day)
              .map((row) => {
                const margin = row.income > 0 ? ((row.net || 0) / row.income) * 100 : 0
                return (
                  <tr key={row.day}>
                    <td>Day {row.day}</td>
                    <td>{formatMoney(row.income || 0)}</td>
                    <td>{formatMoney(row.cost || 0)}</td>
                    <td>{formatMoney(row.net || 0)}</td>
                    <td>{margin.toFixed(2)}%</td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
    </>
  )
}
