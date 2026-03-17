import { useState } from 'react'
import { divIcon } from 'leaflet'
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip } from 'react-leaflet'
import { areas } from '../../data/area.js'
import { roads } from '../../data/roads.js'

const ROAD_COLORS = {
  expressway: '#16a34a',
  'national highway': '#f97316',
  'highway': '#2563eb',
  'major road': '#7c3aed',
  'local road': '#64748b',
}

function BangladeshRoadMap({
  highlightedRouteNodeIds = [],
  highlightedRouteNodePaths = [],
  embedded = false,
  showOnlyHighlightedRoute = false,
  focusOnHighlightedRoute = false,
  locationMarkers = [],
  title = 'Bangladesh Road Network',
  showRoadsByDefault = true,
  showRoadLegend = true,
  showAreaNodes = true,
}) {
  const [visibleRoadTypes, setVisibleRoadTypes] = useState(
    Object.fromEntries(Object.keys(ROAD_COLORS).map((type) => [type, showRoadsByDefault])),
  )

  const areaPointById = new Map(areas.map((area) => [area.id, area]))

  const roadPolylines = roads
    .map((road) => {
      const positions = road.connecteingDistrictIds
        .map((districtId) => areaPointById.get(districtId))
        .filter(Boolean)
        .map((area) => [area.latLong[0], area.latLong[1]])

      return {
        key: `${road.id}-${road.name}`,
        roadName: road.name,
        roadType: road.roadType,
        roadTotalLane: road.roadTotalLane,
        color: ROAD_COLORS[road.roadType] || '#94a3b8',
        positions,
      }
    })
    .filter((road) => road.positions.length > 1 && visibleRoadTypes[road.roadType] !== false)

  const highlightedRoutePositions = highlightedRouteNodeIds
    .map((districtId) => areaPointById.get(districtId))
    .filter(Boolean)
    .map((area) => [area.latLong[0], area.latLong[1]])

  const highlightedRoutePathPolylines = highlightedRouteNodePaths
    .map((nodePath) =>
      (nodePath || [])
        .map((districtId) => areaPointById.get(districtId))
        .filter(Boolean)
        .map((area) => [area.latLong[0], area.latLong[1]])
    )
    .filter((positions) => positions.length > 1)

  const markerCountByAreaId = new Map()
  const positionedLocationMarkers = locationMarkers
    .map((marker) => {
      const area = areaPointById.get(marker.areaId)
      if (!area) return null

      const markerIndex = markerCountByAreaId.get(marker.areaId) || 0
      markerCountByAreaId.set(marker.areaId, markerIndex + 1)

      const angle = markerIndex * (Math.PI / 2)
      const offsetDistance = markerIndex === 0 ? 0 : 0.08

      return {
        ...marker,
        position: [
          area.latLong[0] + Math.sin(angle) * offsetDistance,
          area.latLong[1] + Math.cos(angle) * offsetDistance,
        ],
        areaName: area.name,
      }
    })
    .filter(Boolean)

  const shouldIsolateHighlightedRoute = showOnlyHighlightedRoute && highlightedRoutePositions.length > 1

  const mapBounds = (() => {
    if (!(focusOnHighlightedRoute && highlightedRoutePositions.length > 1)) {
      return [
        [20.6, 87.8],
        [26.8, 92.8],
      ]
    }

    const lats = highlightedRoutePositions.map((position) => position[0])
    const lngs = highlightedRoutePositions.map((position) => position[1])
    const minLat = Math.min(...lats)
    const maxLat = Math.max(...lats)
    const minLng = Math.min(...lngs)
    const maxLng = Math.max(...lngs)

    // Keep a small visual margin around the selected route.
    const latPadding = Math.max(0.18, (maxLat - minLat) * 0.35)
    const lngPadding = Math.max(0.18, (maxLng - minLng) * 0.35)

    return [
      [minLat - latPadding, minLng - lngPadding],
      [maxLat + latPadding, maxLng + lngPadding],
    ]
  })()

  function handleRoadTypeToggle(type) {
    setVisibleRoadTypes((prev) => ({
      ...prev,
      [type]: !prev[type],
    }))
  }

  function createInfrastructureIcon(marker) {
    const iconClass =
      marker.iconType === 'parking'
        ? 'infra-marker infra-marker--parking'
        : marker.iconType === 'busStop'
          ? 'infra-marker infra-marker--bus-stop'
          : 'infra-marker infra-marker--office'
    const iconSymbol = marker.iconType === 'parking' ? '🅿' : marker.iconType === 'busStop' ? '🚏' : '🏢'

    return divIcon({
      className: 'infra-marker-wrap',
      html: `<div class="${iconClass}">${iconSymbol}</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    })
  }

  const mapContent = (
    <>
      <div className="map-title-row">
        <h2>{title}</h2>
        {showRoadLegend ? (
          <div className="legend">
            {Object.entries(ROAD_COLORS).map(([type, color]) => (
              <label key={type} className="legend-toggle">
                <input
                  type="checkbox"
                  checked={visibleRoadTypes[type] !== false}
                  onChange={() => handleRoadTypeToggle(type)}
                />
                <span className="legend-chip">
                  <i style={{ backgroundColor: color }} />
                  {type}
                </span>
              </label>
            ))}
          </div>
        ) : null}
      </div>

      <MapContainer className="bd-map" bounds={mapBounds} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {(shouldIsolateHighlightedRoute ? [] : roadPolylines).map((road) => (
          <Polyline
            key={road.key}
            positions={road.positions}
            pathOptions={{
              color: road.color,
              weight: Math.max(2, Math.min(6, road.roadTotalLane * 1.5)),
              opacity: 0.9,
            }}
          >
            <Tooltip sticky>{`${road.roadName} (${road.roadType})`}</Tooltip>
          </Polyline>
        ))}

        {highlightedRoutePositions.length > 1 ? (
          <Polyline
            positions={highlightedRoutePositions}
            pathOptions={{
              color: '#ef4444',
              weight: 7,
              opacity: 0.92,
              dashArray: '10 8',
            }}
          >
            <Tooltip sticky>Selected Route</Tooltip>
          </Polyline>
        ) : null}

        {highlightedRoutePathPolylines.map((positions, index) => (
          <Polyline
            key={`permit-route-${index}`}
            positions={positions}
            pathOptions={{
              color: '#ef4444',
              weight: 5,
              opacity: 0.78,
              dashArray: '6 5',
            }}
          >
            <Tooltip sticky>Purchased Permit Route</Tooltip>
          </Polyline>
        ))}

        {showAreaNodes
          ? areas.map((area) => (
              <CircleMarker
                key={area.id}
                center={[area.latLong[0], area.latLong[1]]}
                radius={area.isDivision ? 6 : 3.6}
                pathOptions={{ color: '#ffffff', weight: 1, fillColor: '#0f365a', fillOpacity: 0.95 }}
              >
                <Tooltip direction="top" offset={[0, -2]}>
                  {area.name}
                </Tooltip>
              </CircleMarker>
            ))
          : null}

        {positionedLocationMarkers.map((marker) => (
          <Marker
            key={marker.id}
            position={marker.position}
            icon={createInfrastructureIcon(marker)}
          >
            <Tooltip direction="top" offset={[0, -4]}>
              {marker.label} - {marker.areaName}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </>
  )

  if (embedded) {
    return <div className="embedded-map-panel">{mapContent}</div>
  }

  return (
    <section className="map-panel">
      {mapContent}
    </section>
  )
}

export default BangladeshRoadMap
