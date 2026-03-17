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

export default function FuelTradingContent({
  idPrefix,
  currentDay,
  fuelHistoryGraphData,
  formatMoney,
  fuelTypes,
  fuelLineColorByType,
  fuelPrices,
  fuelInventory,
  fuelSellServiceChargeRate,
  totalFuelInStock,
  fuelStorageCapacity,
  minFuelBuyLitres,
  selectedFuelType,
  setSelectedFuelType,
  buyFuelMode,
  setBuyFuelMode,
  fuelLitreInput,
  setFuelLitreInput,
  fuelPriceInput,
  setFuelPriceInput,
  purchasePreview,
  selectedFuelSellPrice,
  sellFuelMode,
  setSellFuelMode,
  sellFuelLitreInput,
  setSellFuelLitreInput,
  sellFuelPriceInput,
  setSellFuelPriceInput,
  sellPreview,
  onBuyFuel,
  onSellFuel,
  fuelStatusMessage,
}) {
  const historyStartDay = fuelHistoryGraphData.history[0]?.day ?? currentDay
  const historyEndDay = fuelHistoryGraphData.history[fuelHistoryGraphData.history.length - 1]?.day ?? currentDay

  return (
    <>
      <p>Fuel prices update daily with up to 5% increase or decrease.</p>

      <div className="fuel-graphs-grid">
        <section className="fuel-graph-card">
          <h4>Fuel Price History</h4>
          <p>
            Day {historyStartDay} to {historyEndDay}
          </p>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="fuel-line-graph">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fuelHistoryGraphData.chartRows} margin={{ top: 14, right: 16, left: 16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d6e5f4" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#4a6f9a' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#4a6f9a' }}
                  domain={[0, (max) => Math.max(1, Number(max) * 1.1)]}
                  tickFormatter={(value) => formatMoney(value)}
                />
                <Tooltip
                  formatter={(value, name) => [formatMoney(Number(value)), String(name)]}
                  labelFormatter={(label) => `Day ${label}`}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {fuelTypes.map((fuelType) => (
                  <Line
                    key={`line-${idPrefix}-${fuelType}`}
                    type="monotone"
                    dataKey={fuelType}
                    name={fuelType}
                    stroke={fuelLineColorByType[fuelType] || '#2078c4'}
                    strokeWidth={2.1}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </svg>
          <div className="fuel-line-legend">
            {fuelTypes.map((fuelType) => (
              <span key={`legend-${idPrefix}-${fuelType}`} className="fuel-line-legend-item">
                <i
                  className="fuel-line-legend-dot"
                  style={{ backgroundColor: fuelLineColorByType[fuelType] || '#2078c4' }}
                />
                {fuelType}
              </span>
            ))}
          </div>
        </section>

        <section className="fuel-graph-card">
          <h4>Fuel Stock History</h4>
          <p>Current stock: {totalFuelInStock.toFixed(2)} L</p>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="fuel-line-graph">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fuelHistoryGraphData.chartRows} margin={{ top: 14, right: 16, left: 16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d6e5f4" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#4a6f9a' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#4a6f9a' }}
                  domain={[0, (max) => Math.max(1, Number(max) * 1.1)]}
                  tickFormatter={(value) => `${Number(value).toFixed(0)} L`}
                />
                <Tooltip
                  formatter={(value) => [`${Number(value).toFixed(2)} L`, 'stock']}
                  labelFormatter={(label) => `Day ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="totalStock"
                  name="stock"
                  className="fuel-line fuel-line--stock"
                  stroke="#0a7f55"
                  strokeWidth={2.4}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </svg>
        </section>
      </div>

      <div className="traffic-table-wrap">
        <table className="traffic-table">
          <thead>
            <tr>
              <th>Fuel Type</th>
              <th>Price Per Litre</th>
              <th>Sell Price (after 1% service)</th>
              <th>In Stock</th>
            </tr>
          </thead>
          <tbody>
            {fuelTypes.map((fuelType) => {
              const buyPrice = fuelPrices[fuelType] ?? 0
              const sellPrice = buyPrice * (1 - fuelSellServiceChargeRate)
              return (
                <tr key={`table-${idPrefix}-${fuelType}`}>
                  <td>{fuelType}</td>
                  <td>{formatMoney(buyPrice)}</td>
                  <td>{formatMoney(sellPrice)}</td>
                  <td>{(fuelInventory[fuelType] ?? 0).toFixed(2)} L</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p>
        Oil storage capacity: {totalFuelInStock.toFixed(2)} / {fuelStorageCapacity.toFixed(0)} L
      </p>
      <p>Minimum purchase requirement: {minFuelBuyLitres.toFixed(2)} litre per transaction.</p>

      <label htmlFor={`${idPrefix}-fuel-type-select`} className="panel-input-label">
        Fuel Type
      </label>
      <select
        id={`${idPrefix}-fuel-type-select`}
        className="panel-select"
        value={selectedFuelType}
        onChange={(event) => setSelectedFuelType(event.target.value)}
      >
        {fuelTypes.map((fuelType) => (
          <option key={`${idPrefix}-${fuelType}`} value={fuelType}>
            {fuelType}
          </option>
        ))}
      </select>

      <div className="fuel-trade-grid">
        <section className="fuel-trade-card">
          <h4>Buy Fuel</h4>
          <label htmlFor={`${idPrefix}-fuel-buy-mode`} className="panel-input-label">
            Buy Mode
          </label>
          <select
            id={`${idPrefix}-fuel-buy-mode`}
            className="panel-select"
            value={buyFuelMode}
            onChange={(event) => setBuyFuelMode(event.target.value)}
          >
            <option value="litre">Buy by litre</option>
            <option value="price">Buy by price</option>
          </select>

          {buyFuelMode === 'litre' ? (
            <>
              <label htmlFor={`${idPrefix}-fuel-litre-input`} className="panel-input-label">
                Litres to Buy
              </label>
              <input
                id={`${idPrefix}-fuel-litre-input`}
                type="number"
                min="0"
                step="0.01"
                className="panel-select"
                value={fuelLitreInput}
                onChange={(event) => setFuelLitreInput(event.target.value)}
              />
            </>
          ) : (
            <>
              <label htmlFor={`${idPrefix}-fuel-price-input`} className="panel-input-label">
                Money to Spend
              </label>
              <input
                id={`${idPrefix}-fuel-price-input`}
                type="number"
                min="0"
                step="0.01"
                className="panel-select"
                value={fuelPriceInput}
                onChange={(event) => setFuelPriceInput(event.target.value)}
              />
            </>
          )}

          <p>
            Buy Preview: {purchasePreview.litres.toFixed(2)} L for {formatMoney(purchasePreview.cost)}
          </p>
        </section>

        <section className="fuel-trade-card">
          <h4>Sell Fuel</h4>
          <p>
            Sell price: {formatMoney(selectedFuelSellPrice)} per litre ({(fuelSellServiceChargeRate * 100).toFixed(0)}% service charge)
          </p>

          <label htmlFor={`${idPrefix}-fuel-sell-mode`} className="panel-input-label">
            Sell Mode
          </label>
          <select
            id={`${idPrefix}-fuel-sell-mode`}
            className="panel-select"
            value={sellFuelMode}
            onChange={(event) => setSellFuelMode(event.target.value)}
          >
            <option value="litre">Sell by litre</option>
            <option value="price">Sell by target money</option>
          </select>

          {sellFuelMode === 'litre' ? (
            <>
              <label htmlFor={`${idPrefix}-fuel-sell-litre-input`} className="panel-input-label">
                Litres to Sell
              </label>
              <input
                id={`${idPrefix}-fuel-sell-litre-input`}
                type="number"
                min="0"
                step="0.01"
                className="panel-select"
                value={sellFuelLitreInput}
                onChange={(event) => setSellFuelLitreInput(event.target.value)}
              />
            </>
          ) : (
            <>
              <label htmlFor={`${idPrefix}-fuel-sell-price-input`} className="panel-input-label">
                Target Money to Receive
              </label>
              <input
                id={`${idPrefix}-fuel-sell-price-input`}
                type="number"
                min="0"
                step="0.01"
                className="panel-select"
                value={sellFuelPriceInput}
                onChange={(event) => setSellFuelPriceInput(event.target.value)}
              />
            </>
          )}

          <p>
            Sell Preview: {sellPreview.litres.toFixed(2)} L for {formatMoney(sellPreview.proceeds)}
          </p>
        </section>
      </div>

      <div className="logo-placement-actions">
        <button type="button" className="primary-btn" onClick={onBuyFuel}>
          Buy Fuel
        </button>
        <button type="button" className="secondary-btn" onClick={onSellFuel}>
          Sell Fuel
        </button>
      </div>

      {fuelStatusMessage ? <p className="empty-text">{fuelStatusMessage}</p> : null}
    </>
  )
}
