export default function ShowOwnedVehiclesWindow({ vehicles, profile, formatMoney }) {
  return (
    <>
      <h3 className="vehicle-list-title">Owned Vehicles</h3>
      {vehicles.length === 0 ? (
        <p className="empty-text">No vehicles yet. Use Buy Vehicles to add one.</p>
      ) : (
        <ul className="owned-vehicle-grid">
          {vehicles.map((vehicle) => (
            <li key={vehicle.id} className="owned-vehicle-card">
              <div className="owned-vehicle-image-wrap">
                <img src={vehicle.img} alt={vehicle.name} className="owned-vehicle-image" />
                {vehicle.logoPlacement && profile.logoDataUrl ? (
                  <img
                    src={profile.logoDataUrl}
                    alt="Company logo"
                    className="owned-vehicle-logo"
                    style={{
                      left: `${vehicle.logoPlacement.x ?? 50}%`,
                      top: `${vehicle.logoPlacement.y ?? 50}%`,
                      width: `${vehicle.logoPlacement.size ?? 78}px`,
                      height: `${vehicle.logoPlacement.size ?? 78}px`,
                    }}
                  />
                ) : null}
              </div>

              <div className="owned-vehicle-info">
                <strong>{vehicle.name}</strong>
                <span>Type: {vehicle.type}</span>
                <span>Capacity: {vehicle.capacity} passengers</span>
                <span>Lifespan: {vehicle.lifespan} years</span>
                <span>Fuel: {vehicle.fuelType}</span>
                <span>Purchase Price: {formatMoney(vehicle.price)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
