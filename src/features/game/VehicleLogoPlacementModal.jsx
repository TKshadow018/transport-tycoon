import { useEffect, useMemo, useState } from 'react'

function VehicleLogoPlacementModal({ isOpen, vehicle, logoDataUrl, onClose, onConfirm }) {
  const [position, setPosition] = useState({ x: 50, y: 50 })
  const [logoSize, setLogoSize] = useState(78)

  useEffect(() => {
    setPosition({ x: 50, y: 50 })
    setLogoSize(78)
  }, [vehicle?.id])

  const imageUrl = useMemo(() => {
    if (!vehicle) return ''
    return vehicle.img || `/cars/${vehicle.id}.jpg`
  }, [vehicle])

  function handlePickPosition(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100

    setPosition({
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y)),
    })
  }

  if (!isOpen || !vehicle) return null

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div className="modal-card logo-placement-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Place Company Logo</h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            x
          </button>
        </div>

        <p>
          First {vehicle.carType} purchase. Click the vehicle image to choose where your company logo will be placed.
        </p>

        <label htmlFor="logo-size-range" className="panel-input-label">
          Logo Size: {logoSize}px
        </label>
        <input
          id="logo-size-range"
          type="range"
          min="36"
          max="180"
          value={logoSize}
          onChange={(event) => setLogoSize(Number(event.target.value))}
          className="logo-size-range"
        />

        <div className="logo-placement-preview" onClick={handlePickPosition} role="presentation">
          <img src={imageUrl} alt={vehicle.carName} className="logo-placement-vehicle-image" />
          {logoDataUrl ? (
            <img
              src={logoDataUrl}
              alt="Company logo"
              className="logo-placement-company-logo"
              style={{
                left: `${position.x}%`,
                top: `${position.y}%`,
                width: `${logoSize}px`,
                height: `${logoSize}px`,
              }}
            />
          ) : null}
        </div>

        <div className="logo-placement-actions">
          <button type="button" className="icon-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="primary-btn" onClick={() => onConfirm({ ...position, size: logoSize })}>
            Confirm & Buy
          </button>
        </div>
      </div>
    </div>
  )
}

export default VehicleLogoPlacementModal