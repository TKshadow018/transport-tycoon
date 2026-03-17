import BuyVehicleModal from '../../game/BuyVehicleModal.jsx'

export default function BuyVehiclesWindow({
  vehicles,
  totalVehicleHoldingCapacity,
  remainingVehicleSlots,
  vehiclePurchaseStatusMessage,
  cash,
  onBuyVehicle,
  formatMoney,
}) {
  return (
    <>
      <h3 className="vehicle-list-title">Buy Vehicles</h3>
      <p>
        Vehicle holding capacity: {vehicles.length} / {totalVehicleHoldingCapacity} (remaining {remainingVehicleSlots})
      </p>
      {vehiclePurchaseStatusMessage ? <p className="empty-text">{vehiclePurchaseStatusMessage}</p> : null}
      <BuyVehicleModal embedded availableCash={cash} onBuy={onBuyVehicle} formatMoney={formatMoney} />
    </>
  )
}
