export default function PromotionWindow({
  selectedPromotionScope,
  selectedPromotionDistrictId,
  orderedAreas,
  promotionOptions,
  cash,
  formatMoney,
  promotionReach,
  promotionStatusMessage,
  onScopeChange,
  onDistrictChange,
  onRunPromotion,
}) {
  return (
    <>
      <h3 className="vehicle-list-title">Promotion Control Room</h3>
      <p>Select district or nationwide target, then run any of 9 promotion types.</p>

      <div className="office-promotion-controls">
        <label htmlFor="promotion-scope" className="panel-input-label">
          Promotion Scope
        </label>
        <select
          id="promotion-scope"
          className="panel-select"
          value={selectedPromotionScope}
          onChange={(event) => onScopeChange(event.target.value)}
        >
          <option value="district">District</option>
          <option value="nationwide">Nationwide</option>
        </select>

        {selectedPromotionScope === 'district' ? (
          <>
            <label htmlFor="promotion-district" className="panel-input-label">
              District
            </label>
            <select
              id="promotion-district"
              className="panel-select"
              value={selectedPromotionDistrictId}
              onChange={(event) => onDistrictChange(event.target.value)}
            >
              <option value="">Select district</option>
              {orderedAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </>
        ) : null}
      </div>

      <div className="office-promo-grid">
        {promotionOptions.map((option) => {
          const scopeMultiplier = selectedPromotionScope === 'nationwide' ? 3 : 1
          const effectiveCost = option.cost * scopeMultiplier
          const effectiveReach = option.reachBoost * scopeMultiplier

          return (
            <article key={option.id} className="vehicle-card">
              <strong>{option.name}</strong>
              <span>Base cost: {formatMoney(option.cost)}</span>
              <span>Targeted cost: {formatMoney(effectiveCost)}</span>
              <span>Expected reach boost: +{effectiveReach}</span>
              <button
                type="button"
                className="primary-btn"
                disabled={cash < effectiveCost || (selectedPromotionScope === 'district' && !selectedPromotionDistrictId)}
                onClick={() => onRunPromotion(option.id)}
              >
                Launch Promotion
              </button>
            </article>
          )
        })}
      </div>

      <p>Total promotion reach: {promotionReach}</p>
      {promotionStatusMessage ? <p className="empty-text">{promotionStatusMessage}</p> : null}
    </>
  )
}
