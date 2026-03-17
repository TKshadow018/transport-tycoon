import { cars } from '../../data/car.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

function BuyVehicleModal({ isOpen = true, availableCash, onClose, onBuy, embedded = false, formatMoney }) {
  if (!embedded && !isOpen) return null

  const moneyFormatter = formatMoney || ((value) => formatCurrency(value))

  const storeContent = (
    <>
      <div className="modal-header">
        <h3>Buy Vehicle</h3>
        {!embedded && (
          <button type="button" className="icon-btn" onClick={onClose}>
            x
          </button>
        )}
      </div>
      <p>Available cash: {moneyFormatter(availableCash)}</p>

      <ul className="store-list">
        {cars.map((item) => {
          const imageUrl = item.img || `/cars/${item.id}.jpg`
          const isAffordable = availableCash >= item.carPrice

          return (
            <li key={item.id} className="store-item">
              <img src={imageUrl} alt={item.carName} className="store-item-image" />
              <div>
                <strong>{item.carName}</strong>
                <p>
                  {item.carType} | Capacity {item.carPessengerCapacity} | Lifespan {item.carLifespan}y | Fuel {item.carFuelType}
                </p>
                <p>{moneyFormatter(item.carPrice)}</p>
              </div>
              <button
                type="button"
                className="primary-btn"
                disabled={!isAffordable}
                onClick={() => onBuy(item)}
              >
                Buy
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )

  if (embedded) {
    return <div className="panel-card buy-vehicle-panel">{storeContent}</div>
  }

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {storeContent}
      </div>
    </div>
  )
}

export default BuyVehicleModal
