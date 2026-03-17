import BangladeshRoadMap from '../../game/BangladeshRoadMap.jsx'

export default function SeeRoadNetworkWindow() {
  return (
    <>
      <h3 className="vehicle-list-title">Bangladesh Road Network</h3>
      <p>Review the road network without leaving the Manage Office workspace.</p>
      <BangladeshRoadMap highlightedRouteNodeIds={[]} embedded />
    </>
  )
}
