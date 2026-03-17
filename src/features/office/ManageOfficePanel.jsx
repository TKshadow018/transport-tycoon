import ManageOfficeTabs from './ManageOfficeTabs.jsx'
import AddDriverWindow from './windows/AddDriverWindow.jsx'
import AddHelperWindow from './windows/AddHelperWindow.jsx'
import AddOfficeClerkWindow from './windows/AddOfficeClerkWindow.jsx'
import PromotionWindow from './windows/PromotionWindow.jsx'
import FinanceWindow from './windows/FinanceWindow.jsx'
import BuyVehiclesWindow from './windows/BuyVehiclesWindow.jsx'
import BuyFuelWindow from './windows/BuyFuelWindow.jsx'
import SeeRoadNetworkWindow from './windows/SeeRoadNetworkWindow.jsx'
import SeeTrafficDemandWindow from './windows/SeeTrafficDemandWindow.jsx'
import RoutePermitWindow from './windows/RoutePermitWindow.jsx'
import ShowCompetitorsWindow from './windows/ShowCompetitorsWindow.jsx'
import ShowOwnedVehiclesWindow from './windows/ShowOwnedVehiclesWindow.jsx'
import ContactHospitalityWindow from './windows/ContactHospitalityWindow.jsx'
import BuildBusStopWindow from './windows/BuildBusStopWindow.jsx'

export default function ManageOfficePanel(props) {
  const {
    manageOfficeView,
    actionAvailability,
    onManageOfficeViewChange,
    hiredDrivers,
    hiredHelpers,
    hiredOfficeClerks,
    hiringStatusMessage,
  } = props

  return (
    <section className="map-panel">
      <div className="panel-card">
        <h2>Manage Office</h2>
        <p>Use the top buttons to switch tools: staff hiring, promotions, and finance analytics.</p>

        <ManageOfficeTabs
          manageOfficeView={manageOfficeView}
          actionAvailability={actionAvailability}
          onSelect={onManageOfficeViewChange}
        />

        <p>
          Team count: {hiredDrivers.length} driver(s), {hiredHelpers.length} helper(s), {hiredOfficeClerks.length} office clerk(s).
        </p>

        <div className="office-window">
          {manageOfficeView === 'addDriver' ? <AddDriverWindow availableDriverPool={props.availableDriverPool} formatMoney={props.formatMoney} onHire={props.onHireStaffMember} /> : null}
          {manageOfficeView === 'addHelper' ? <AddHelperWindow availableHelperPool={props.availableHelperPool} formatMoney={props.formatMoney} onHire={props.onHireStaffMember} /> : null}
          {manageOfficeView === 'addOfficeClerk' ? <AddOfficeClerkWindow availableOfficeClerkPool={props.availableOfficeClerkPool} formatMoney={props.formatMoney} onHire={props.onHireStaffMember} /> : null}
          {manageOfficeView === 'promotion' ? (
            <PromotionWindow
              selectedPromotionScope={props.selectedPromotionScope}
              selectedPromotionDistrictId={props.selectedPromotionDistrictId}
              orderedAreas={props.orderedAreas}
              promotionOptions={props.promotionOptions}
              cash={props.cash}
              formatMoney={props.formatMoney}
              promotionReach={props.promotionReach}
              promotionStatusMessage={props.promotionStatusMessage}
              onScopeChange={props.onPromotionScopeChange}
              onDistrictChange={props.onPromotionDistrictChange}
              onRunPromotion={props.onRunPromotion}
            />
          ) : null}
          {manageOfficeView === 'finance' ? (
            <FinanceWindow
              hiredOfficeClerks={props.hiredOfficeClerks}
              officeFinanceSummary={props.officeFinanceSummary}
              latestDailyFinance={props.latestDailyFinance}
              financeGraphData={props.financeGraphData}
              financeTrendRows={props.financeTrendRows}
              formatMoney={props.formatMoney}
            />
          ) : null}
          {manageOfficeView === 'buyVehicles' ? (
            <BuyVehiclesWindow
              vehicles={props.vehicles}
              totalVehicleHoldingCapacity={props.totalVehicleHoldingCapacity}
              remainingVehicleSlots={props.remainingVehicleSlots}
              vehiclePurchaseStatusMessage={props.vehiclePurchaseStatusMessage}
              cash={props.cash}
              onBuyVehicle={props.onBuyVehicle}
              formatMoney={props.formatMoney}
            />
          ) : null}
          {manageOfficeView === 'buyFuel' ? <BuyFuelWindow renderFuelTradingContent={props.renderFuelTradingContent} /> : null}
          {manageOfficeView === 'seeRoadNetwork' ? <SeeRoadNetworkWindow /> : null}
          {manageOfficeView === 'seeTrafficDemand' ? (
            <SeeTrafficDemandWindow
              selectedTrafficFromId={props.selectedTrafficFromId}
              orderedAreas={props.orderedAreas}
              trafficRows={props.trafficRows}
              onTrafficFromChange={props.onSelectedTrafficFromIdChange}
            />
          ) : null}
          {manageOfficeView === 'getRoutePermit' ? <RoutePermitWindow {...props} /> : null}
          {manageOfficeView === 'showCompetitors' ? (
            <ShowCompetitorsWindow
              competitorOperations={props.competitorOperations}
              selectedCompetitor={props.selectedCompetitor}
              onSelectCompetitor={props.onSelectedCompetitorChange}
              formatMoney={props.formatMoney}
            />
          ) : null}
          {manageOfficeView === 'showOwnedVehicles' ? (
            <ShowOwnedVehiclesWindow vehicles={props.vehicles} profile={props.profile} formatMoney={props.formatMoney} />
          ) : null}
          {manageOfficeView === 'contactHospitality' ? <ContactHospitalityWindow /> : null}
          {manageOfficeView === 'buildBusStop' ? (
            <BuildBusStopWindow
              formatMoney={props.formatMoney}
              busStopBaseCost={props.busStopBaseCost}
              busStopDivisionExtra={props.busStopDivisionExtra}
              busStopTouristExtra={props.busStopTouristExtra}
              busStopCapitalExtra={props.busStopCapitalExtra}
              eligibleBusStopNodeIds={props.eligibleBusStopNodeIds}
              selectedBusStopNodeId={props.selectedBusStopNodeId}
              areaById={props.areaById}
              busStops={props.busStops}
              selectedBusStopArea={props.selectedBusStopArea}
              selectedBusStopCost={props.selectedBusStopCost}
              cash={props.cash}
              onSelectedBusStopNodeIdChange={props.onSelectedBusStopNodeIdChange}
              onBuildBusStop={props.onBuildBusStop}
              busStopStatusMessage={props.busStopStatusMessage}
            />
          ) : null}
        </div>

        {hiringStatusMessage ? <p className="empty-text">{hiringStatusMessage}</p> : null}
      </div>
    </section>
  )
}
