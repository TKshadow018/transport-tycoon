import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import BangladeshRoadMap from '../features/game/BangladeshRoadMap.jsx'
import BuyVehicleModal from '../features/game/BuyVehicleModal.jsx'
import StartScreen from '../features/game/StartScreen.jsx'
import VehicleSidebar from '../features/game/VehicleSidebar.jsx'
import VehicleLogoPlacementModal from '../features/game/VehicleLogoPlacementModal.jsx'
import ManageOfficePanel from '../features/office/ManageOfficePanel.jsx'
import BuildOfficePanel from '../features/game/panels/BuildOfficePanel.jsx'
import EndDayReportModal from '../features/game/panels/EndDayReportModal.jsx'
import FuelTradingContent from '../features/game/panels/FuelTradingContent.jsx'
import SetUpTripPanel from '../features/game/panels/SetUpTripPanel.jsx'
import RoutePermitWindow from '../features/office/windows/RoutePermitWindow.jsx'
import SeeTrafficDemandWindow from '../features/office/windows/SeeTrafficDemandWindow.jsx'
import ShowCompetitorsWindow from '../features/office/windows/ShowCompetitorsWindow.jsx'
import { areas } from '../data/area.js'
import { baseTraffic } from '../data/baseTraffic.js'
import { companies } from '../data/company.js'
import { drivers } from '../data/drivers.js'
import { helpers } from '../data/helper.js'
import { depotUpgrades } from '../data/depotUpgrades.js'
import { officeUpgrades } from '../data/officeUpgrades.js'
import { officeClerks } from '../data/officeClerks.js'
import { oilFacilityUpgrades } from '../data/oilFacilityUpgrades.js'
import { roads } from '../data/roads.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import {
  addBusStop,
  hydrateBusStopState,
  resetBusStopState,
  setBusStopStatusMessage,
  setSelectedBusStopNodeId,
} from '../store/busStopSlice.js'
import {
  hydrateFuelState,
  resetFuelState,
  setBuyFuelMode,
  setFuelInventory,
  setFuelLitreInput,
  setFuelPriceInput,
  setFuelPrices,
  setFuelStatusMessage,
  setSelectedFuelType,
  setSellFuelLitreInput,
  setSellFuelMode,
  setSellFuelPriceInput,
  upsertFuelMarketSnapshot,
} from '../store/fuelSlice.js'
import {
  adjustCash,
  hydrateGameSessionState,
  initializeGameSession,
  setActiveAction,
  setCurrencyUnit,
  setCurrentDayAndWeek,
  setOfficeTabUnlocked,
} from '../store/gameSessionSlice.js'
import {
  hydrateOfficeInfrastructureState,
  resetOfficeInfrastructureState,
  setOfficeStateData,
  setOfficeStatusMessage,
  setParkingFacilities,
  setParkingStatusMessage,
  setSelectedParkingAreaId,
  setSelectedParkingSizeTierId,
} from '../store/officeInfrastructureSlice.js'
import {
  hydrateOfficeWindowState,
  resetOfficeWindowState,
  setManageOfficeView,
  setSelectedCompetitorId,
  setSelectedTrafficFromId,
} from '../store/officeWindowSlice.js'
import {
  applyPromotionResult,
  hydratePromotionFinanceState,
  resetPromotionFinanceState,
  setPromotionStatusMessage,
  setSelectedPromotionDistrictId,
  setSelectedPromotionScope,
  upsertFinanceDailySnapshot,
} from '../store/promotionFinanceSlice.js'
import {
  addObtainedRoutePermit,
  hydrateRoutePermitState,
  resetRoutePermitState,
  setIsApplyingPermit,
  setPermitFromId,
  setPermitToId,
  setRoutePermitBlockedWeek,
  setRoutePermitStatusMessage,
} from '../store/routePermitSlice.js'
import {
  addHiredDriver,
  addHiredHelper,
  addHiredOfficeClerk,
  hydrateStaffState,
  resetStaffState,
  setHiringStatusMessage,
} from '../store/staffSlice.js'
import {
  addConfiguredTrip,
  hydrateTripSetupState,
  removeConfiguredTrip,
  resetTripSetupState,
  setEditingTripId,
  setSelectedTripDriverName,
  setSelectedTripHelperName,
  setSelectedTripPermitId,
  setSelectedTripVehicleId,
  setShowTripCountStep,
  setTripCountInput,
  setTripStatusMessage,
  setTripTicketPriceInput,
  updateConfiguredTrip,
} from '../store/tripSetupSlice.js'
import {
  clearLogoPlacementFlow,
  hydrateVehiclePurchaseState,
  resetVehiclePurchaseState,
  setIsLogoPlacementOpen,
  setPendingVehiclePurchase,
  setTypeLogoPlacement,
  setVehiclePurchaseStatusMessage,
} from '../store/vehiclePurchaseSlice.js'

function getEnvNumber(name, fallback) {
  const rawValue = import.meta.env[name]
  const parsedValue = Number(rawValue)
  return Number.isFinite(parsedValue) ? parsedValue : fallback
}

const STARTING_CASH = getEnvNumber('VITE_STARTING_INITIAL_CASH', 25000)
const PERMIT_APPROVAL_CHANCE_PER_DAY = getEnvNumber('VITE_PERMIT_APPROVAL_CHANCE_PER_DAY', 0.33)
const BUS_STOP_BASE_COST = getEnvNumber('VITE_BUS_STOP_BASE_COST', 1000)
const BUS_STOP_DIVISION_EXTRA = getEnvNumber('VITE_BUS_STOP_DIVISION_EXTRA', 1000)
const BUS_STOP_TOURIST_EXTRA = getEnvNumber('VITE_BUS_STOP_TOURIST_EXTRA', 1000)
const BUS_STOP_CAPITAL_EXTRA = getEnvNumber('VITE_BUS_STOP_CAPITAL_EXTRA', 3000)
const FUEL_LITRE_PER_NODE_TRAVERSAL = getEnvNumber('VITE_FUEL_LITRE_PER_NODE_TRAVERSAL', 2)
const MIN_FUEL_BUY_LITRES = getEnvNumber('VITE_MIN_FUEL_BUY_LITRES', 2)
const MAX_DRIVER_WORK_HOURS = getEnvNumber('VITE_MAX_DRIVER_WORK_HOURS', 12)
const DRIVER_REST_HOURS_AFTER_TRIP = 0.5
const PARKING_BUILD_COST = getEnvNumber('VITE_PARKING_BUILD_COST', 4000)
const LOCAL_SAVE_STORAGE_KEY = 'transport_tycoon_full_save_v1'

const ROAD_TYPE_TRAVEL_HOURS = {
  'local road': 1.5,
  'major road': 1.25,
  highway: 1,
  'national highway': 0.75,
  expressway: 0.5,
}
const PARKING_SIZE_OPTIONS = [
  { id: 'small', label: 'Small Parking', capacity: 4, costMultiplier: 1 },
  { id: 'medium', label: 'Medium Parking', capacity: 8, costMultiplier: 1.8 },
  { id: 'large', label: 'Large Parking', capacity: 14, costMultiplier: 2.7 },
  { id: 'terminal', label: 'Terminal Parking', capacity: 22, costMultiplier: 4 },
]

const ACTION_LABELS = {
  seeRoadNetwork: 'See Road Network',
  seeTrafficDemand: 'See Traffic Demand',
  buyVehicles: 'Buy Vehicles',
  buyFuel: 'Buy Fuel',
  showOwnedVehicles: 'Show Owned Vehicles',
  getRoutePermit: 'Get Route Permit',
  showCompetitors: 'Show Competitors',
  setUpTrip: 'Set Up Trip',
  settings: 'Settings',
  buildBusStop: 'Build Bus Stop',
  buildOffice: 'Build Office',
  manageOffice: 'Manage Office',
  contactHospitality: 'Contact Restaurants & Hotels',
}

const ROAD_TYPE_FEE = {
  expressway: 5000,
  'national highway': 2500,
  highway: 1000,
  'local road': 500,
}

const COMPETITOR_ROUTE_RULES = {
  dhakaDivisionMin: 10,
  expresswayOnlyMin: 10,
  nationalHighwayOnlyMin: 7,
  otherRoutesMin: 3,
}

const TICKET_BASE_PRICE_BY_NODE_INDEX = {
  first: 0,
  second: 2,
  third: 1.5,
  onward: 1,
}

const FUEL_TYPES = ['diesel', 'patrol', 'octen', 'cng', 'hybrid', 'magicfuel']
const INITIAL_FUEL_PRICE_PER_LITRE = {
  diesel: 1.28,
  patrol: 1.14,
  octen: 1.36,
  cng: 0.92,
  hybrid: 1.08,
  magicfuel: 1.9,
}
const DAILY_FUEL_PRICE_SWING = 0.05
const FUEL_SELL_SERVICE_CHARGE_RATE = 0.01
const FUEL_LINE_COLOR_BY_TYPE = {
  diesel: '#1565c0',
  patrol: '#ef6c00',
  octen: '#7b1fa2',
  cng: '#00897b',
  hybrid: '#5d4037',
  magicfuel: '#c2185b',
}
const PROMOTION_OPTIONS = [
  { id: 'facebook-ads', name: 'Facebook Ads Campaign', cost: 400, reachBoost: 5 },
  { id: 'youtube-shorts', name: 'YouTube Shorts Promotion', cost: 550, reachBoost: 7 },
  { id: 'newspaper-ad', name: 'Newspaper Full-Page Ad', cost: 800, reachBoost: 9 },
  { id: 'local-radio-ad', name: 'Local Radio Ad', cost: 950, reachBoost: 11 },
  { id: 'tv-spot', name: 'TV Prime-Time Spot', cost: 1500, reachBoost: 16 },
  { id: 'billboard-drive', name: 'Billboard Drive', cost: 1700, reachBoost: 18 },
  { id: 'bus-branding', name: 'Bus Branding Wrap', cost: 1300, reachBoost: 14 },
  { id: 'launch-event', name: 'District Launch Event', cost: 1100, reachBoost: 13 },
  { id: 'festival-sponsorship', name: 'Festival Sponsorship', cost: 2200, reachBoost: 24 },
]

function calculateParkingBaseCost(area) {
  if (!area) return PARKING_BUILD_COST

  let cost = PARKING_BUILD_COST
  if (area.isDivision) cost += 1200
  if (area.isMajorTouristAttraction) cost += 1000
  if (area.isCapital) cost += 3500
  return cost
}

function createSeededRandom(seedText) {
  let seed = 0

  for (let index = 0; index < seedText.length; index += 1) {
    seed = (seed * 31 + seedText.charCodeAt(index)) >>> 0
  }

  return function nextRandom() {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function pickRandomCompanies(companyPool, count, random) {
  const picked = [...companyPool]

  for (let index = picked.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = picked[index]
    picked[index] = picked[swapIndex]
    picked[swapIndex] = current
  }

  return picked.slice(0, count)
}

function buildDirectRoutes(orderedAreas) {
  const uniqueRoutes = new Map()
  const areaById = new Map(orderedAreas.map((area) => [area.id, area]))

  for (const road of roads) {
    const ids = road.connecteingDistrictIds || []

    for (let index = 0; index < ids.length - 1; index += 1) {
      const fromId = ids[index]
      const toId = ids[index + 1]
      const minNode = Math.min(fromId, toId)
      const maxNode = Math.max(fromId, toId)
      const key = `${minNode}-${maxNode}-${road.roadType}`

      if (uniqueRoutes.has(key)) continue

      uniqueRoutes.set(key, {
        id: key,
        fromId,
        toId,
        fromName: areaById.get(fromId)?.name || `#${fromId}`,
        toName: areaById.get(toId)?.name || `#${toId}`,
        roadType: road.roadType,
        roadName: road.name,
      })
    }
  }

  return Array.from(uniqueRoutes.values())
}

function createRouteOperation(route, minimumCompanyCount, categoryLabel) {
  const random = createSeededRandom(`${route.id}-${categoryLabel}`)
  const maxExtra = Math.max(0, companies.length - minimumCompanyCount)
  const extraCompanyCount = Math.floor(random() * Math.min(4, maxExtra + 1))
  const targetCompanyCount = Math.min(companies.length, minimumCompanyCount + extraCompanyCount)
  const activeCompanies = pickRandomCompanies(companies, targetCompanyCount, random)

  return {
    ...route,
    categoryLabel,
    minimumCompanyCount,
    companies: activeCompanies.map((company) => ({
      companyId: company.id,
      busCount: Math.floor(random() * 29) + 2,
    })),
  }
}

function getNodeBasePriceByPosition(nodeIndex) {
  if (nodeIndex === 0) return TICKET_BASE_PRICE_BY_NODE_INDEX.first
  if (nodeIndex === 1) return TICKET_BASE_PRICE_BY_NODE_INDEX.second
  if (nodeIndex === 2) return TICKET_BASE_PRICE_BY_NODE_INDEX.third
  return TICKET_BASE_PRICE_BY_NODE_INDEX.onward
}

function getNodeTicketExtra(area) {
  if (!area) return 0

  let extra = 0
  if (area.isCapital) extra += 0.5
  if (area.isDivision) extra += 0.25
  if (area.isMajorTouristAttraction) extra += 0.25
  return extra
}

function calculateBaseTicketFee(nodePath, areaById) {
  if (!nodePath || nodePath.length === 0) {
    return 0
  }

  const total = nodePath.reduce((sum, nodeId, index) => {
    const area = areaById.get(nodeId)
    return sum + getNodeBasePriceByPosition(index) + getNodeTicketExtra(area)
  }, 0)

  return Math.round(total * 100) / 100
}

function calculateBusStopCost(area) {
  if (!area) return BUS_STOP_BASE_COST

  let cost = BUS_STOP_BASE_COST
  if (area.isDivision) cost += BUS_STOP_DIVISION_EXTRA
  if (area.isMajorTouristAttraction) cost += BUS_STOP_TOURIST_EXTRA
  if (area.isCapital) cost += BUS_STOP_CAPITAL_EXTRA
  return cost
}

function buildCompetitorOperations(orderedAreas, companyPricingMultiplierById) {
  const directRoutes = buildDirectRoutes(orderedAreas)
  const areaById = new Map(orderedAreas.map((area) => [area.id, area]))
  const dhaka = orderedAreas.find((area) => area.name.toLowerCase() === 'dhaka')
  const divisions = orderedAreas.filter((area) => area.isDivision && area.id !== dhaka?.id)

  const dhakaDivisionRoutes = dhaka
    ? divisions.map((division) => ({
        id: `dhaka-${division.id}`,
        fromId: dhaka.id,
        toId: division.id,
        fromName: dhaka.name,
        toName: division.name,
        roadType: 'mixed',
        roadName: 'Dhaka to Division Intercity Corridor',
      }))
    : []

  const expresswayOnlyRoutes = directRoutes.filter((route) => route.roadType === 'expressway')
  const nationalHighwayOnlyRoutes = directRoutes.filter((route) => route.roadType === 'national highway')
  const otherRoutes = directRoutes.filter(
    (route) => route.roadType !== 'expressway' && route.roadType !== 'national highway'
  )

  const routeOperations = [
    ...dhakaDivisionRoutes.map((route) =>
      createRouteOperation(route, COMPETITOR_ROUTE_RULES.dhakaDivisionMin, 'Dhaka to Division Cities')
    ),
    ...expresswayOnlyRoutes.map((route) =>
      createRouteOperation(route, COMPETITOR_ROUTE_RULES.expresswayOnlyMin, 'Expressway-Only Route')
    ),
    ...nationalHighwayOnlyRoutes.map((route) =>
      createRouteOperation(
        route,
        COMPETITOR_ROUTE_RULES.nationalHighwayOnlyMin,
        'National Highway-Only Route'
      )
    ),
    ...otherRoutes.map((route) =>
      createRouteOperation(route, COMPETITOR_ROUTE_RULES.otherRoutesMin, 'Other Node-to-Node Route')
    ),
  ].map((route) => {
    const estimatedRoute = estimateRoutePermit(route.fromId, route.toId, orderedAreas)
    const nodePath = estimatedRoute?.nodePath?.length ? estimatedRoute.nodePath : [route.fromId, route.toId]
    const baseTicketFee = calculateBaseTicketFee(nodePath, areaById)

    return {
      ...route,
      nodePath,
      baseTicketFee,
      companies: route.companies.map((operation) => {
        const companyMultiplier = companyPricingMultiplierById[operation.companyId] ?? 1
        const actualTicketFee = Math.round(baseTicketFee * companyMultiplier * 100) / 100

        return {
          ...operation,
          companyMultiplier,
          actualTicketFee,
        }
      }),
    }
  })

  const operationsByCompany = new Map(
    companies.map((company) => [
      company.id,
      {
        ...company,
        totalBuses: 0,
        operations: [],
      },
    ])
  )

  for (const route of routeOperations) {
    for (const operation of route.companies) {
      const companyEntry = operationsByCompany.get(operation.companyId)
      if (!companyEntry) continue

      companyEntry.totalBuses += operation.busCount
      companyEntry.operations.push({
        routeId: route.id,
        categoryLabel: route.categoryLabel,
        fromName: route.fromName,
        toName: route.toName,
        roadType: route.roadType,
        roadName: route.roadName,
        busCount: operation.busCount,
        baseTicketFee: route.baseTicketFee,
        actualTicketFee: operation.actualTicketFee,
        companyMultiplier: operation.companyMultiplier,
      })
    }
  }

  const companyRows = Array.from(operationsByCompany.values()).sort((a, b) => b.totalBuses - a.totalBuses)
  const routeRuleSummary = {
    dhakaDivision: {
      totalRoutes: dhakaDivisionRoutes.length,
      minCompanies: COMPETITOR_ROUTE_RULES.dhakaDivisionMin,
    },
    expresswayOnly: {
      totalRoutes: expresswayOnlyRoutes.length,
      minCompanies: COMPETITOR_ROUTE_RULES.expresswayOnlyMin,
    },
    nationalHighwayOnly: {
      totalRoutes: nationalHighwayOnlyRoutes.length,
      minCompanies: COMPETITOR_ROUTE_RULES.nationalHighwayOnlyMin,
    },
    otherRoutes: {
      totalRoutes: otherRoutes.length,
      minCompanies: COMPETITOR_ROUTE_RULES.otherRoutesMin,
    },
  }

  return {
    companyRows,
    routeOperations,
    routeRuleSummary,
  }
}

function getNodeCharge(area) {
  if (!area) return 0

  let charge = 0
  if (area.isDivision) charge += 1000
  if (area.isCapital) charge += 10000
  if (area.isMajorTouristAttraction) charge += 2000
  return charge
}

function buildRoadGraph() {
  const graph = new Map()

  for (const road of roads) {
    const edgeFee = ROAD_TYPE_FEE[road.roadType] ?? 1000
    const ids = road.connecteingDistrictIds || []

    for (let index = 0; index < ids.length - 1; index += 1) {
      const from = ids[index]
      const to = ids[index + 1]
      const edge = {
        to,
        roadType: road.roadType,
        roadName: road.name,
        edgeFee,
      }
      const reverseEdge = {
        to: from,
        roadType: road.roadType,
        roadName: road.name,
        edgeFee,
      }

      if (!graph.has(from)) graph.set(from, [])
      if (!graph.has(to)) graph.set(to, [])

      graph.get(from).push(edge)
      graph.get(to).push(reverseEdge)
    }
  }

  return graph
}

function estimateRoutePermit(fromId, toId, orderedAreas) {
  if (!fromId || !toId || fromId === toId) {
    return null
  }

  const graph = buildRoadGraph()
  const areaById = new Map(orderedAreas.map((area) => [area.id, area]))
  const nodes = orderedAreas.map((area) => area.id)
  const dist = new Map(nodes.map((id) => [id, Number.POSITIVE_INFINITY]))
  const prev = new Map()
  const visited = new Set()

  dist.set(fromId, 0)

  while (visited.size < nodes.length) {
    let current = null
    let currentDistance = Number.POSITIVE_INFINITY

    for (const nodeId of nodes) {
      if (!visited.has(nodeId) && dist.get(nodeId) < currentDistance) {
        current = nodeId
        currentDistance = dist.get(nodeId)
      }
    }

    if (current === null || currentDistance === Number.POSITIVE_INFINITY) {
      break
    }

    if (current === toId) {
      break
    }

    visited.add(current)
    const edges = graph.get(current) || []

    for (const edge of edges) {
      const isTransitNode = edge.to !== toId && edge.to !== fromId
      const nodeCharge = isTransitNode ? getNodeCharge(areaById.get(edge.to)) : 0
      const nextDistance = currentDistance + edge.edgeFee + nodeCharge

      if (nextDistance < (dist.get(edge.to) ?? Number.POSITIVE_INFINITY)) {
        dist.set(edge.to, nextDistance)
        prev.set(edge.to, {
          node: current,
          edge,
        })
      }
    }
  }

  if (!prev.has(toId)) {
    return null
  }

  const nodePath = [toId]
  const segments = []
  let cursor = toId

  while (cursor !== fromId) {
    const step = prev.get(cursor)
    if (!step) {
      break
    }

    segments.push({
      from: step.node,
      to: cursor,
      roadType: step.edge.roadType,
      roadName: step.edge.roadName,
      edgeFee: step.edge.edgeFee,
    })
    cursor = step.node
    nodePath.push(cursor)
  }

  nodePath.reverse()
  segments.reverse()

  const breakdownItems = []
  let segmentFeeTotal = 0
  let nodeChargeTotal = 0

  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]
    const fromArea = areaById.get(segment.from)
    const toArea = areaById.get(segment.to)
    const isTransitNode = index < segments.length - 1
    const nodeCharge = isTransitNode ? getNodeCharge(toArea) : 0

    segmentFeeTotal += segment.edgeFee
    nodeChargeTotal += nodeCharge

    breakdownItems.push({
      key: `${segment.from}-${segment.to}-${index}`,
      fromName: fromArea?.name || `#${segment.from}`,
      toName: toArea?.name || `#${segment.to}`,
      roadType: segment.roadType,
      roadName: segment.roadName,
      edgeFee: segment.edgeFee,
      nodeCharge,
      nodeIsDivision: Boolean(isTransitNode && toArea?.isDivision),
      nodeIsCapital: Boolean(isTransitNode && toArea?.isCapital),
      nodeIsTourist: Boolean(isTransitNode && toArea?.isMajorTouristAttraction),
      stepTotal: segment.edgeFee + nodeCharge,
    })
  }

  return {
    totalFee: dist.get(toId) || 0,
    nodePath,
    segments,
    breakdown: {
      segmentFeeTotal,
      nodeChargeTotal,
      totalFee: dist.get(toId) || 0,
      items: breakdownItems,
    },
  }
}

function App() {
  const dispatch = useDispatch()
  const { manageOfficeView, selectedTrafficFromId, selectedCompetitorId } = useSelector(
    (state) => state.officeWindow
  )
  const { cash, currentDay, currentWeek, activeAction, currencyUnit, isOfficeTabUnlocked } = useSelector(
    (state) => state.gameSession
  )
  const {
    obtainedRoutePermits,
    isApplyingPermit,
    permitFromId,
    permitToId,
    routePermitBlockedWeek,
    routePermitStatusMessage,
  } = useSelector((state) => state.routePermit)
  const {
    selectedTripPermitId,
    selectedTripVehicleId,
    selectedTripDriverName,
    selectedTripHelperName,
    tripTicketPriceInput,
    tripCountInput,
    showTripCountStep,
    trips,
    tripStatusMessage,
    editingTripId,
  } = useSelector((state) => state.tripSetup)
  const {
    fuelPrices,
    fuelInventory,
    selectedFuelType,
    buyFuelMode,
    fuelLitreInput,
    fuelPriceInput,
    sellFuelMode,
    sellFuelLitreInput,
    sellFuelPriceInput,
    fuelStatusMessage,
    fuelMarketHistory,
  } = useSelector((state) => state.fuel)
  const {
    parkingFacilities,
    selectedParkingAreaId,
    selectedParkingSizeTierId,
    parkingStatusMessage,
    officeState,
    officeStatusMessage,
  } = useSelector((state) => state.officeInfrastructure)
  const { hiredDrivers, hiredHelpers, hiredOfficeClerks, hiringStatusMessage } = useSelector((state) => state.staff)
  const { busStops, selectedBusStopNodeId, busStopStatusMessage } = useSelector((state) => state.busStop)
  const {
    selectedPromotionScope,
    selectedPromotionDistrictId,
    promotionReach,
    promotionSpendTotal,
    promotionStatusMessage,
    financeDailyHistory,
  } = useSelector((state) => state.promotionFinance)
  const { pendingVehiclePurchase, isLogoPlacementOpen, typeLogoPlacements, vehiclePurchaseStatusMessage } = useSelector(
    (state) => state.vehiclePurchase
  )

  const [profile, setProfile] = useState(null)
  const [vehicles, setVehicles] = useState([])
  const [isEndDayReportOpen, setIsEndDayReportOpen] = useState(false)
  const [dailyTripReport, setDailyTripReport] = useState(null)
  const [loadGameError, setLoadGameError] = useState('')
  const [hasSavedGame, setHasSavedGame] = useState(() => {
    try {
      return Boolean(window.localStorage.getItem(LOCAL_SAVE_STORAGE_KEY))
    } catch {
      return false
    }
  })
  const [companyPricingMultiplierById, setCompanyPricingMultiplierById] = useState(() => {
    const next = {}

    for (const company of companies) {
      const multiplier = 0.8 + Math.random() * 0.4
      next[company.id] = Math.round(multiplier * 1000) / 1000
    }

    return next
  })

  const companyInitials = useMemo(() => {
    if (!profile?.companyName) return 'TT'
    return profile.companyName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 3)
      .toUpperCase()
  }, [profile])

  const orderedAreas = useMemo(() => [...areas].sort((a, b) => a.id - b.id), [])
  const areaById = useMemo(() => new Map(orderedAreas.map((area) => [area.id, area])), [orderedAreas])

  const estimatedPermit = useMemo(() => {
    const fromId = Number(permitFromId)
    const toId = Number(permitToId)
    if (!fromId || !toId) return null
    return estimateRoutePermit(fromId, toId, orderedAreas)
  }, [permitFromId, permitToId, orderedAreas])

  const trafficRows = useMemo(() => {
    if (!selectedTrafficFromId) {
      return []
    }

    const fromAreaId = Number(selectedTrafficFromId)
    const fromIndex = orderedAreas.findIndex((area) => area.id === fromAreaId)

    if (fromIndex < 0) {
      return []
    }

    return orderedAreas.map((toArea, toIndex) => ({
      toAreaId: toArea.id,
      toAreaName: toArea.name,
      demand: baseTraffic[fromIndex]?.[toIndex] ?? 0,
    }))
  }, [orderedAreas, selectedTrafficFromId])

  const competitorOperations = useMemo(
    () => buildCompetitorOperations(orderedAreas, companyPricingMultiplierById),
    [companyPricingMultiplierById, orderedAreas]
  )
  const formatMoney = useMemo(
    () => (value) => formatCurrency(value, { unit: currencyUnit, maximumFractionDigits: 2 }),
    [currencyUnit]
  )
  const selectedCompetitor = useMemo(() => {
    const selectedId = Number(selectedCompetitorId)
    if (selectedId) {
      const matchedCompany = competitorOperations.companyRows.find((company) => company.id === selectedId)
      if (matchedCompany) return matchedCompany
    }

    return competitorOperations.companyRows[0] || null
  }, [competitorOperations.companyRows, selectedCompetitorId])

  const selectedRouteCompetitorOperations = useMemo(() => {
    const fromId = Number(permitFromId)
    const toId = Number(permitToId)

    if (!fromId || !toId || fromId === toId) {
      return []
    }

    const companyById = new Map(companies.map((company) => [company.id, company]))
    const routePairKeySet = new Set([fromId < toId ? `${fromId}-${toId}` : `${toId}-${fromId}`])

    for (const segment of estimatedPermit?.segments || []) {
      const segmentFromId = Number(segment.from)
      const segmentToId = Number(segment.to)
      if (!segmentFromId || !segmentToId || segmentFromId === segmentToId) continue
      routePairKeySet.add(
        segmentFromId < segmentToId ? `${segmentFromId}-${segmentToId}` : `${segmentToId}-${segmentFromId}`
      )
    }

    return competitorOperations.routeOperations
      .filter((route) => {
        const routeKey = route.fromId < route.toId ? `${route.fromId}-${route.toId}` : `${route.toId}-${route.fromId}`
        return routePairKeySet.has(routeKey)
      })
      .map((route) => ({
        ...route,
        companies: [...route.companies]
          .map((operation) => ({
            ...operation,
            companyName: companyById.get(operation.companyId)?.companyName || `#${operation.companyId}`,
            logo: companyById.get(operation.companyId)?.logo || '',
            companyMultiplier: operation.companyMultiplier,
            actualTicketFee: operation.actualTicketFee,
          }))
          .sort((left, right) => right.busCount - left.busCount),
      }))
  }, [competitorOperations.routeOperations, permitFromId, permitToId, estimatedPermit])

  const eligibleBusStopNodeIds = useMemo(() => {
    const idSet = new Set()

    for (const permit of obtainedRoutePermits) {
      for (const nodeId of permit.nodePath || []) {
        idSet.add(nodeId)
      }
    }

    return Array.from(idSet).sort((left, right) => left - right)
  }, [obtainedRoutePermits])
  const purchasedPermitRoutePaths = useMemo(() => {
    const uniquePaths = new Map()

    for (const permit of obtainedRoutePermits) {
      const path = permit.nodePath || []
      if (path.length < 2) continue

      const forwardKey = path.join('-')
      const reverseKey = [...path].reverse().join('-')
      const key = forwardKey < reverseKey ? forwardKey : reverseKey

      if (!uniquePaths.has(key)) {
        uniquePaths.set(key, path)
      }
    }

    return Array.from(uniquePaths.values())
  }, [obtainedRoutePermits])

  const selectedBusStopArea = useMemo(() => {
    const nodeId = Number(selectedBusStopNodeId)
    if (!nodeId) return null
    return areaById.get(nodeId) || null
  }, [areaById, selectedBusStopNodeId])

  const selectedBusStopCost = useMemo(
    () => calculateBusStopCost(selectedBusStopArea),
    [selectedBusStopArea]
  )
  const selectedParkingArea = useMemo(() => {
    const nodeId = Number(selectedParkingAreaId)
    if (!nodeId) return null
    return areaById.get(nodeId) || null
  }, [areaById, selectedParkingAreaId])
  const selectedParkingTier = useMemo(
    () => PARKING_SIZE_OPTIONS.find((tier) => tier.id === selectedParkingSizeTierId) || PARKING_SIZE_OPTIONS[0],
    [selectedParkingSizeTierId]
  )
  const selectedAreaParkingFacility = useMemo(() => {
    const nodeId = Number(selectedParkingAreaId)
    if (!nodeId) return null
    return parkingFacilities.find((facility) => facility.nodeId === nodeId) || null
  }, [parkingFacilities, selectedParkingAreaId])
  const parkingBuildPreview = useMemo(() => {
    if (!selectedParkingArea || !selectedParkingTier) return null

    const baseCost = calculateParkingBaseCost(selectedParkingArea)
    const targetCapacity = selectedParkingTier.capacity

    if (selectedAreaParkingFacility) {
      if (targetCapacity <= selectedAreaParkingFacility.capacity) {
        return {
          mode: 'none',
          cost: 0,
          targetCapacity,
        }
      }

      const addCapacity = targetCapacity - selectedAreaParkingFacility.capacity
      const upgradeCostPerSlot = Math.round(baseCost * 0.42)
      return {
        mode: 'upgrade',
        cost: addCapacity * upgradeCostPerSlot,
        targetCapacity,
        addCapacity,
      }
    }

    return {
      mode: 'build',
      cost: Math.round(baseCost * selectedParkingTier.costMultiplier),
      targetCapacity,
    }
  }, [selectedAreaParkingFacility, selectedParkingArea, selectedParkingTier])
  const availableDriverPool = useMemo(
    () => drivers.filter((driver) => !hiredDrivers.some((hired) => hired.name === driver.name)),
    [hiredDrivers]
  )
  const availableHelperPool = useMemo(
    () => helpers.filter((helper) => !hiredHelpers.some((hired) => hired.name === helper.name)),
    [hiredHelpers]
  )
  const availableOfficeClerkPool = useMemo(
    () => officeClerks.filter((clerk) => !hiredOfficeClerks.some((hired) => hired.name === clerk.name)),
    [hiredOfficeClerks]
  )
  const selectedTripPermit = useMemo(
    () => obtainedRoutePermits.find((permit) => permit.id === selectedTripPermitId) || null,
    [obtainedRoutePermits, selectedTripPermitId]
  )
  const selectedTripVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === selectedTripVehicleId) || null,
    [selectedTripVehicleId, vehicles]
  )
  const selectedTripDriver = useMemo(
    () => hiredDrivers.find((driver) => driver.name === selectedTripDriverName) || null,
    [hiredDrivers, selectedTripDriverName]
  )
  const selectedTripHelper = useMemo(
    () => hiredHelpers.find((helper) => helper.name === selectedTripHelperName) || null,
    [hiredHelpers, selectedTripHelperName]
  )
  const assignedTripVehicleIds = useMemo(
    () => new Set(trips.filter((trip) => trip.id !== editingTripId).map((trip) => trip.vehicleId).filter(Boolean)),
    [editingTripId, trips]
  )
  const assignedTripDriverNames = useMemo(
    () => new Set(trips.filter((trip) => trip.id !== editingTripId).map((trip) => trip.driverName).filter(Boolean)),
    [editingTripId, trips]
  )
  const assignedTripHelperNames = useMemo(
    () =>
      new Set(trips.filter((trip) => trip.id !== editingTripId).map((trip) => trip.helperName).filter(Boolean)),
    [editingTripId, trips]
  )
  const selectedTripRouteNodeCount = selectedTripPermit?.nodePath?.length || 0
  const tripFuelRequiredLitres = useMemo(() => {
    if (selectedTripRouteNodeCount < 2) return 0
    const nodeTraversalCount = selectedTripRouteNodeCount - 1
    return Math.round(nodeTraversalCount * FUEL_LITRE_PER_NODE_TRAVERSAL * 100) / 100
  }, [selectedTripRouteNodeCount])
  const tripDurationHours = useMemo(() => {
    if (!selectedTripPermit) return 0
    const segments = selectedTripPermit.segments
    if (segments?.length) {
      return Math.round(
        segments.reduce((sum, seg) => sum + (ROAD_TYPE_TRAVEL_HOURS[seg.roadType] ?? 1), 0) * 100
      ) / 100
    }
    // fallback for permits obtained before segment storage was added
    const nodeCount = selectedTripPermit.nodePath?.length || 0
    if (nodeCount < 2) return 0
    return Math.round((nodeCount - 1) * 1 * 100) / 100
  }, [selectedTripPermit])
  const maxTripsAllowedByDriverHours = useMemo(() => {
    if (tripDurationHours <= 0) return 1
    return Math.max(1, Math.floor(MAX_DRIVER_WORK_HOURS / tripDurationHours))
  }, [tripDurationHours])
  const recommendedTripsWithRest = useMemo(() => {
    if (tripDurationHours <= 0) return 1
    const cycleHours = tripDurationHours + DRIVER_REST_HOURS_AFTER_TRIP
    return Math.max(1, Math.floor((MAX_DRIVER_WORK_HOURS + DRIVER_REST_HOURS_AFTER_TRIP) / cycleHours))
  }, [tripDurationHours])
  const totalFuelInStock = useMemo(
    () => Object.values(fuelInventory).reduce((sum, litres) => sum + litres, 0),
    [fuelInventory]
  )
  useEffect(() => {
    const snapshot = {
      day: currentDay,
      prices: { ...fuelPrices },
      totalStock: Math.round(totalFuelInStock * 1000) / 1000,
    }

    dispatch(upsertFuelMarketSnapshot(snapshot))
  }, [currentDay, fuelPrices, totalFuelInStock])
  const tripFuelType = selectedTripVehicle?.fuelType || selectedFuelType
  const tripFuelUnitPrice = fuelPrices[tripFuelType] ?? 0
  const tripFuelCost = Math.round(tripFuelRequiredLitres * tripFuelUnitPrice * 100) / 100
  const selectedTripRoutePricingSummary = useMemo(() => {
    if (!selectedTripPermit) {
      return {
        hasAnyPricing: false,
        direct: null,
        connected: null,
        combined: null,
      }
    }

    const directFees = competitorOperations.routeOperations
      .filter(
        (route) =>
          (route.fromId === selectedTripPermit.fromId && route.toId === selectedTripPermit.toId) ||
          (route.fromId === selectedTripPermit.toId && route.toId === selectedTripPermit.fromId)
      )
      .flatMap((route) => route.companies.map((operation) => operation.actualTicketFee))

    const direct = directFees.length
      ? {
          min: Math.min(...directFees),
          max: Math.max(...directFees),
          avg: Math.round((directFees.reduce((sum, fee) => sum + fee, 0) / directFees.length) * 100) / 100,
        }
      : null

    const nodePath = selectedTripPermit.nodePath || []
    const segmentStats = []

    if (nodePath.length > 1) {
      for (let index = 0; index < nodePath.length - 1; index += 1) {
        const fromId = nodePath[index]
        const toId = nodePath[index + 1]

        const segmentFees = competitorOperations.routeOperations
          .filter(
            (route) =>
              (route.fromId === fromId && route.toId === toId) ||
              (route.fromId === toId && route.toId === fromId)
          )
          .flatMap((route) => route.companies.map((operation) => operation.actualTicketFee))

        if (segmentFees.length === 0) {
          segmentStats.length = 0
          break
        }

        segmentStats.push({
          min: Math.min(...segmentFees),
          max: Math.max(...segmentFees),
          avg: segmentFees.reduce((sum, fee) => sum + fee, 0) / segmentFees.length,
        })
      }
    }

    const connected = segmentStats.length
      ? {
          min: Math.round(segmentStats.reduce((sum, stat) => sum + stat.min, 0) * 100) / 100,
          max: Math.round(segmentStats.reduce((sum, stat) => sum + stat.max, 0) * 100) / 100,
          avg: Math.round(segmentStats.reduce((sum, stat) => sum + stat.avg, 0) * 100) / 100,
        }
      : null

    const sources = [direct, connected].filter(Boolean)
    if (sources.length === 0) {
      return {
        hasAnyPricing: false,
        direct,
        connected,
        combined: null,
      }
    }

    const combined = {
      min: Math.round(Math.min(...sources.map((source) => source.min)) * 100) / 100,
      max: Math.round(Math.max(...sources.map((source) => source.max)) * 100) / 100,
      avg: Math.round((sources.reduce((sum, source) => sum + source.avg, 0) / sources.length) * 100) / 100,
    }

    return {
      hasAnyPricing: true,
      direct,
      connected,
      combined,
    }
  }, [competitorOperations.routeOperations, selectedTripPermit])
  const selectedTripRouteCompetitorPricing = useMemo(() => {
    if (!selectedTripPermit) return []

    const companyById = new Map(companies.map((company) => [company.id, company]))

    return competitorOperations.routeOperations
      .filter(
        (route) =>
          (route.fromId === selectedTripPermit.fromId && route.toId === selectedTripPermit.toId) ||
          (route.fromId === selectedTripPermit.toId && route.toId === selectedTripPermit.fromId)
      )
      .flatMap((route) =>
        route.companies.map((operation) => ({
          routeId: route.id,
          routeLabel: `${route.fromName} -> ${route.toName}`,
          companyId: operation.companyId,
          companyName: companyById.get(operation.companyId)?.companyName || `#${operation.companyId}`,
          busCount: operation.busCount,
          actualTicketFee: operation.actualTicketFee,
        }))
      )
      .sort((left, right) => left.actualTicketFee - right.actualTicketFee)
  }, [competitorOperations.routeOperations, selectedTripPermit])

  const averageCompetitorTicketPrice = useMemo(() => {
    return selectedTripRoutePricingSummary.direct?.avg || selectedTripRoutePricingSummary.connected?.avg || 0
  }, [selectedTripRoutePricingSummary])
  const competitorMinTicketPrice = useMemo(() => {
    return selectedTripRoutePricingSummary.direct?.min || selectedTripRoutePricingSummary.connected?.min || 0
  }, [selectedTripRoutePricingSummary])
  const competitorMaxTicketPrice = useMemo(() => {
    return selectedTripRoutePricingSummary.direct?.max || selectedTripRoutePricingSummary.connected?.max || 0
  }, [selectedTripRoutePricingSummary])
  const busStopNodeIdSet = useMemo(() => new Set(busStops.map((busStop) => busStop.nodeId)), [busStops])
  const selectedPermitBusStopCount = useMemo(() => {
    if (!selectedTripPermit?.nodePath?.length) return 0
    return selectedTripPermit.nodePath.filter((nodeId) => busStopNodeIdSet.has(nodeId)).length
  }, [busStopNodeIdSet, selectedTripPermit])
  const isTripSetupSelectionReady = Boolean(selectedTripPermitId && selectedTripVehicleId && selectedTripDriverName)
  const tripReadiness = useMemo(() => {
    const hasOffice = officeState.officeLevel > 0
    const hasCar = vehicles.some((vehicle) => !assignedTripVehicleIds.has(vehicle.id))
    const hasHiredDriver = hiredDrivers.some((driver) => !assignedTripDriverNames.has(driver.name))
    const hasFuelSelectionContext = Boolean(selectedTripPermitId && selectedTripVehicleId)
    const hasEnoughFuel = hasFuelSelectionContext && tripFuelRequiredLitres > 0 && totalFuelInStock >= tripFuelRequiredLitres
    const hasDepotOrParking = officeState.depotLevel > 0 || parkingFacilities.length > 0
    const hasRoutePermit = obtainedRoutePermits.length > 0
    const hasTwoBusStopsOnPermit = selectedPermitBusStopCount >= 2

    return {
      hasOffice,
      hasCar,
      hasHiredDriver,
      hasEnoughFuel,
      hasDepotOrParking,
      hasRoutePermit,
      hasTwoBusStopsOnPermit,
      canSetUp:
        hasOffice &&
        hasCar &&
        hasHiredDriver &&
        hasEnoughFuel &&
        hasDepotOrParking &&
        hasRoutePermit &&
        hasTwoBusStopsOnPermit,
    }
  }, [
    officeState.officeLevel,
    vehicles,
    hiredDrivers,
    assignedTripVehicleIds,
    assignedTripDriverNames,
    selectedTripPermitId,
    selectedTripVehicleId,
    totalFuelInStock,
    officeState.depotLevel,
    parkingFacilities.length,
    obtainedRoutePermits.length,
    selectedPermitBusStopCount,
    tripFuelRequiredLitres,
  ])
  const firstTripRequirementActionKey = useMemo(() => {
    if (!tripReadiness.hasOffice) return 'office'
    if (!tripReadiness.hasDepotOrParking) return 'storage'
    if (!tripReadiness.hasCar) return 'vehicle'
    if (!tripReadiness.hasHiredDriver) return 'driver'
    if (!tripReadiness.hasRoutePermit) return 'permit'
    if (!tripReadiness.hasEnoughFuel) return 'fuel'
    if (!tripReadiness.hasTwoBusStopsOnPermit) return 'busStop'
    return null
  }, [tripReadiness])
  const setupProgress = useMemo(() => {
    const hasOffice = officeState.officeLevel > 0
    const hasStorage = officeState.depotLevel > 0 || parkingFacilities.length > 0
    const hasAnyStaff = hiredDrivers.length + hiredHelpers.length + hiredOfficeClerks.length > 0
    const hasVehicle = vehicles.length > 0

    return {
      hasOffice,
      hasStorage,
      hasOfficeAndStorage: hasOffice && hasStorage,
      hasAnyStaff,
      hasVehicle,
      hasVehicleAndStaff: hasVehicle && hasAnyStaff,
    }
  }, [
    officeState.officeLevel,
    officeState.depotLevel,
    parkingFacilities.length,
    hiredDrivers.length,
    hiredHelpers.length,
    hiredOfficeClerks.length,
    vehicles.length,
  ])
  const actionAvailability = useMemo(() => {
    const reasonOffice = 'Follow Set Up Trip to unlock Build Office first.'
    const reasonOps = 'Build office and at least one depot or parking first.'
    const reasonPermit = 'Buy at least one vehicle and hire at least one staff first.'

    return {
      setUpTrip: { enabled: true, reason: '' },
      buildOffice: {
        enabled: isOfficeTabUnlocked || setupProgress.hasOffice,
        reason: reasonOffice,
      },
      manageOffice: {
        enabled: setupProgress.hasOfficeAndStorage,
        reason: reasonOps,
      },
      buyVehicles: {
        enabled: setupProgress.hasOfficeAndStorage,
        reason: reasonOps,
      },
      getRoutePermit: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      buyFuel: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      showOwnedVehicles: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      buildBusStop: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      showCompetitors: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      contactHospitality: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      seeRoadNetwork: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      seeTrafficDemand: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
      settings: {
        enabled: setupProgress.hasVehicleAndStaff,
        reason: reasonPermit,
      },
    }
  }, [isOfficeTabUnlocked, setupProgress])
  const officeFinanceSummary = useMemo(() => {
    const allStaff = [...hiredDrivers, ...hiredHelpers, ...hiredOfficeClerks]
    const monthlySalaryCommitment = allStaff.reduce((sum, staff) => sum + (staff.salaryDemand || 0), 0)
    const driverSalary = hiredDrivers.reduce((sum, driver) => sum + (driver.salaryDemand || 0), 0)
    const helperSalary = hiredHelpers.reduce((sum, helper) => sum + (helper.salaryDemand || 0), 0)
    const officeClerkSalary = hiredOfficeClerks.reduce((sum, clerk) => sum + (clerk.salaryDemand || 0), 0)
    const avgFuelPrice = FUEL_TYPES.reduce((sum, fuelType) => sum + (fuelPrices[fuelType] ?? 0), 0) / FUEL_TYPES.length
    const fuelInventoryValue = Math.round(totalFuelInStock * avgFuelPrice * 100) / 100
    const vehicleAssetValue = vehicles.reduce((sum, vehicle) => sum + (vehicle.price || 0), 0)

    return {
      monthlySalaryCommitment,
      dailySalaryEstimate: Math.round((monthlySalaryCommitment / 30) * 100) / 100,
      driverSalary,
      helperSalary,
      officeClerkSalary,
      fuelInventoryValue,
      vehicleAssetValue,
      promotionSpendTotal,
      projectedWorkingCapital: Math.round((cash + vehicleAssetValue + fuelInventoryValue) * 100) / 100,
    }
  }, [
    hiredDrivers,
    hiredHelpers,
    hiredOfficeClerks,
    fuelPrices,
    totalFuelInStock,
    vehicles,
    promotionSpendTotal,
    cash,
  ])
  const latestDailyFinance = useMemo(() => {
    if (financeDailyHistory.length === 0) {
      return {
        day: currentDay,
        income: 0,
        cost: 0,
        net: 0,
      }
    }

    return financeDailyHistory[financeDailyHistory.length - 1]
  }, [currentDay, financeDailyHistory])
  const financeTrendRows = useMemo(() => financeDailyHistory.slice(-14), [financeDailyHistory])
  const financeGraphData = useMemo(() => {
    const assetRows = [
      { label: 'Cash', value: Math.max(0, cash) },
      { label: 'Fleet', value: officeFinanceSummary.vehicleAssetValue },
      { label: 'Fuel', value: officeFinanceSummary.fuelInventoryValue },
      { label: 'Promotion Reach', value: promotionReach * 50 },
    ]
    const maxAssetValue = Math.max(1, ...assetRows.map((row) => row.value))

    const expenses = [
      { label: 'Drivers', value: officeFinanceSummary.driverSalary },
      { label: 'Helpers', value: officeFinanceSummary.helperSalary },
      { label: 'Office Clerks', value: officeFinanceSummary.officeClerkSalary },
      { label: 'Promotion', value: officeFinanceSummary.promotionSpendTotal },
    ]
    const totalExpense = Math.max(1, expenses.reduce((sum, row) => sum + row.value, 0))

    const staffRows = [
      { label: 'Drivers', value: hiredDrivers.length },
      { label: 'Helpers', value: hiredHelpers.length },
      { label: 'Office Clerks', value: hiredOfficeClerks.length },
    ]
    const maxStaffValue = Math.max(1, ...staffRows.map((row) => row.value))

    return {
      assetRows,
      maxAssetValue,
      expenses,
      totalExpense,
      staffRows,
      maxStaffValue,
    }
  }, [
    officeFinanceSummary,
    hiredDrivers.length,
    hiredHelpers.length,
    hiredOfficeClerks.length,
  ])

  const currentOfficeUpgrade = officeState.officeLevel > 0 ? officeUpgrades[officeState.officeLevel - 1] : null
  const currentDepotUpgrade = officeState.depotLevel > 0 ? depotUpgrades[officeState.depotLevel - 1] : null
  const currentOilFacilityUpgrade =
    officeState.oilFacilityLevel > 0 ? oilFacilityUpgrades[officeState.oilFacilityLevel - 1] : null
  const nextOfficeUpgrade = officeUpgrades[officeState.officeLevel] || null
  const nextDepotUpgrade = depotUpgrades[officeState.depotLevel] || null
  const nextOilFacilityUpgrade = oilFacilityUpgrades[officeState.oilFacilityLevel] || null
  const depotCapacity = useMemo(() => {
    if (!currentDepotUpgrade) return 0
    return currentDepotUpgrade.capacity
  }, [currentDepotUpgrade])
  const totalParkingCapacity = useMemo(
    () => parkingFacilities.reduce((sum, facility) => sum + facility.capacity, 0),
    [parkingFacilities]
  )
  const totalVehicleHoldingCapacity = depotCapacity + totalParkingCapacity
  const remainingVehicleSlots = Math.max(0, totalVehicleHoldingCapacity - vehicles.length)
  const fuelStorageCapacity = useMemo(() => {
    const facilityCapacity = currentOilFacilityUpgrade ? currentOilFacilityUpgrade.capacityLitres : 0
    const fleetTankCapacity = vehicles.reduce((sum, v) => sum + (v.fuelTankCapacity || 0), 0)
    return facilityCapacity + fleetTankCapacity
  }, [currentOilFacilityUpgrade, vehicles])
  const selectedFuelPrice = fuelPrices[selectedFuelType] ?? 0
  const selectedFuelSellPrice = Math.round(selectedFuelPrice * (1 - FUEL_SELL_SERVICE_CHARGE_RATE) * 1000) / 1000
  const purchasePreview = useMemo(() => {
    const byLitre = Number(fuelLitreInput)
    const byPrice = Number(fuelPriceInput)

    if (buyFuelMode === 'litre') {
      const litres = Number.isFinite(byLitre) && byLitre > 0 ? byLitre : 0
      const cost = litres * selectedFuelPrice
      return {
        litres,
        cost,
      }
    }

    const cost = Number.isFinite(byPrice) && byPrice > 0 ? byPrice : 0
    const litres = selectedFuelPrice > 0 ? cost / selectedFuelPrice : 0
    return {
      litres,
      cost,
    }
  }, [buyFuelMode, fuelLitreInput, fuelPriceInput, selectedFuelPrice])
  const sellPreview = useMemo(() => {
    const byLitre = Number(sellFuelLitreInput)
    const byPrice = Number(sellFuelPriceInput)

    if (sellFuelMode === 'litre') {
      const litres = Number.isFinite(byLitre) && byLitre > 0 ? byLitre : 0
      const proceeds = litres * selectedFuelSellPrice
      return {
        litres,
        proceeds,
      }
    }

    const proceeds = Number.isFinite(byPrice) && byPrice > 0 ? byPrice : 0
    const litres = selectedFuelSellPrice > 0 ? proceeds / selectedFuelSellPrice : 0
    return {
      litres,
      proceeds,
    }
  }, [sellFuelLitreInput, sellFuelMode, sellFuelPriceInput, selectedFuelSellPrice])
  const fuelHistoryGraphData = useMemo(() => {
    const history = fuelMarketHistory.slice(-20)
    const chartRows = history.map((entry) => {
      const row = {
        day: entry.day,
        totalStock: entry.totalStock,
      }
      for (const fuelType of FUEL_TYPES) {
        row[fuelType] = entry.prices[fuelType] ?? 0
      }
      return row
    })

    const maxPrice = Math.max(1, ...chartRows.flatMap((entry) => FUEL_TYPES.map((fuelType) => entry[fuelType] ?? 0)))
    const maxStock = Math.max(1, ...chartRows.map((entry) => entry.totalStock ?? 0))

    return {
      history,
      chartRows,
      maxPrice,
      maxStock,
    }
  }, [fuelMarketHistory])
  const infrastructureMapMarkers = useMemo(() => {
    const markers = []
    const headOfficeAreaId = Number(officeState.spotId)

    if (officeState.officeLevel > 0 && headOfficeAreaId) {
      markers.push({
        id: 'head-office',
        areaId: headOfficeAreaId,
        label: 'Head Office',
        iconType: 'office',
      })
    }

    for (const facility of parkingFacilities) {
      markers.push({
        id: `parking-${facility.id}`,
        areaId: facility.nodeId,
        label: `Parking (${facility.capacity} cars)`,
        iconType: 'parking',
      })
    }

    for (const busStop of busStops) {
      markers.push({
        id: `bus-stop-${busStop.id}`,
        areaId: busStop.nodeId,
        label: `Bus Stop`,
        iconType: 'busStop',
      })
    }

    return markers
  }, [officeState.spotId, officeState.officeLevel, parkingFacilities, busStops])

  function handleStart(nextProfile) {
    setLoadGameError('')
    setProfile(nextProfile)
    setVehicles([])
    dispatch(resetBusStopState())
    dispatch(initializeGameSession({ startingCash: STARTING_CASH }))
    dispatch(resetOfficeWindowState())
    dispatch(resetOfficeInfrastructureState())
    dispatch(resetPromotionFinanceState())
    dispatch(resetRoutePermitState())
    dispatch(resetStaffState())
    dispatch(resetTripSetupState())
    dispatch(resetVehiclePurchaseState())
    dispatch(resetFuelState())
    setIsEndDayReportOpen(false)
    setDailyTripReport(null)
  }

  function handleSaveGame() {
    if (!profile) {
      return
    }

    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      profile,
      vehicles,
      dailyTripReport,
      companyPricingMultiplierById,
      redux: {
        busStop: {
          busStops,
          selectedBusStopNodeId,
          busStopStatusMessage,
        },
        fuel: {
          fuelPrices,
          fuelInventory,
          selectedFuelType,
          buyFuelMode,
          fuelLitreInput,
          fuelPriceInput,
          sellFuelMode,
          sellFuelLitreInput,
          sellFuelPriceInput,
          fuelStatusMessage,
          fuelMarketHistory,
        },
        gameSession: {
          cash,
          currentDay,
          currentWeek,
          activeAction,
          currencyUnit,
          isOfficeTabUnlocked,
        },
        officeInfrastructure: {
          parkingFacilities,
          selectedParkingAreaId,
          selectedParkingSizeTierId,
          parkingStatusMessage,
          officeState,
          officeStatusMessage,
        },
        officeWindow: {
          manageOfficeView,
          selectedTrafficFromId,
          selectedCompetitorId,
        },
        promotionFinance: {
          selectedPromotionScope,
          selectedPromotionDistrictId,
          promotionReach,
          promotionSpendTotal,
          promotionStatusMessage,
          financeDailyHistory,
        },
        routePermit: {
          obtainedRoutePermits,
          isApplyingPermit,
          permitFromId,
          permitToId,
          routePermitBlockedWeek,
          routePermitStatusMessage,
        },
        staff: {
          hiredDrivers,
          hiredHelpers,
          hiredOfficeClerks,
          hiringStatusMessage,
        },
        tripSetup: {
          selectedTripPermitId,
          selectedTripVehicleId,
          selectedTripDriverName,
          selectedTripHelperName,
          tripTicketPriceInput,
          tripCountInput,
          showTripCountStep,
          trips,
          tripStatusMessage,
          editingTripId,
        },
        vehiclePurchase: {
          pendingVehiclePurchase,
          isLogoPlacementOpen,
          typeLogoPlacements,
          vehiclePurchaseStatusMessage,
        },
      },
    }

    try {
      window.localStorage.setItem(LOCAL_SAVE_STORAGE_KEY, JSON.stringify(payload))
      setHasSavedGame(true)
      setLoadGameError('')
      dispatch(setTripStatusMessage('Game saved to local storage.'))
    } catch {
      dispatch(setTripStatusMessage('Failed to save game in local storage.'))
    }
  }

  function handleLoadSavedGame() {
    let parsedSave = null
    try {
      const rawSave = window.localStorage.getItem(LOCAL_SAVE_STORAGE_KEY)
      if (!rawSave) {
        setHasSavedGame(false)
        setLoadGameError('No saved game found.')
        return
      }
      parsedSave = JSON.parse(rawSave)
    } catch {
      setLoadGameError('Saved game data is corrupted or unreadable.')
      return
    }

    const savedProfile = parsedSave?.profile
    const savedRedux = parsedSave?.redux || {}

    if (!savedProfile || typeof savedProfile !== 'object') {
      setLoadGameError('Saved game is invalid: missing company profile.')
      return
    }

    setProfile(savedProfile)
    setVehicles(Array.isArray(parsedSave.vehicles) ? parsedSave.vehicles : [])
    setDailyTripReport(parsedSave.dailyTripReport || null)
    setIsEndDayReportOpen(false)
    setCompanyPricingMultiplierById(
      parsedSave.companyPricingMultiplierById && typeof parsedSave.companyPricingMultiplierById === 'object'
        ? parsedSave.companyPricingMultiplierById
        : companyPricingMultiplierById
    )

    dispatch(hydrateBusStopState(savedRedux.busStop))
    dispatch(hydrateFuelState(savedRedux.fuel))
    dispatch(hydrateGameSessionState(savedRedux.gameSession))
    dispatch(hydrateOfficeInfrastructureState(savedRedux.officeInfrastructure))
    dispatch(hydrateOfficeWindowState(savedRedux.officeWindow))
    dispatch(hydratePromotionFinanceState(savedRedux.promotionFinance))
    dispatch(hydrateRoutePermitState(savedRedux.routePermit))
    dispatch(hydrateStaffState(savedRedux.staff))
    dispatch(hydrateTripSetupState(savedRedux.tripSetup))
    dispatch(hydrateVehiclePurchaseState(savedRedux.vehiclePurchase))
    dispatch(setTripStatusMessage('Saved game loaded from local storage.'))

    setLoadGameError('')
    setHasSavedGame(true)
  }

  function getRandomPassengerCount(capacity, minRatio, maxRatio) {
    const safeCapacity = Math.max(0, Math.floor(capacity || 0))
    if (safeCapacity <= 0) return 0

    const low = Math.max(0, Math.min(1, minRatio))
    const high = Math.max(low, Math.min(1, maxRatio))
    const minCount = Math.floor(safeCapacity * low)
    const maxCount = Math.floor(safeCapacity * high)
    if (maxCount <= minCount) return minCount
    return minCount + Math.floor(Math.random() * (maxCount - minCount + 1))
  }

  function calculateTripPassengerCount(ticketPrice, capacity, pricing) {
    if (!pricing?.hasCompetitorPricing) {
      return getRandomPassengerCount(capacity, 0.5, 1)
    }

    const minPrice = pricing.minPrice
    const maxPrice = pricing.maxPrice
    const avgPrice = pricing.avgPrice

    if (ticketPrice > maxPrice * 2) return 0
    if (ticketPrice > maxPrice * 1.5) return getRandomPassengerCount(capacity, 0, 0.25)
    if (ticketPrice > maxPrice) return getRandomPassengerCount(capacity, 0, 0.5)
    if (ticketPrice > avgPrice) return getRandomPassengerCount(capacity, 0, 0.75)
    if (ticketPrice > minPrice) return getRandomPassengerCount(capacity, 0, 0.9)
    if (ticketPrice < minPrice) return getRandomPassengerCount(capacity, 0.7, 1)

    return getRandomPassengerCount(capacity, 0, 0.9)
  }

  function buildDailyTripReport(dayNumber) {
    if (trips.length === 0) {
      return {
        day: dayNumber,
        entries: [],
        totalPassengers: 0,
        totalIncome: 0,
        totalCost: 0,
        totalNet: 0,
        abandonedTrips: 0,
        remainingFuelInventory: { ...fuelInventory },
      }
    }

    const entries = []
    let tripSerial = 1
    const remainingFuelInventory = { ...fuelInventory }

    for (const trip of trips) {
      const runCount = Math.max(1, Number(trip.tripCount) || 1)
      const perLegFuelCost = runCount > 0 ? (Number(trip.fuelCost) || 0) / runCount : 0
      const vehicleCapacity = Math.max(0, Number(trip.vehicleCapacity) || 0)
      const ticketPrice = Number(trip.ticketPrice) || 0
      const driverHonesty = Number(trip.driverHonesty) || 0
      const helperHonesty = Number(trip.helperHonesty) || 0
      const trustFactor = (driverHonesty + helperHonesty) / 200
      const fuelPerLeg = Math.max(0, Number(trip.fuelPerLegLitres) || 0)

      const pricing = {
        hasCompetitorPricing: Boolean(trip.hasCompetitorPricing),
        minPrice: Number(trip.competitorMinPrice) || 0,
        maxPrice: Number(trip.competitorMaxPrice) || 0,
        avgPrice: Number(trip.competitorAvgPrice) || 0,
      }

      for (let legIndex = 0; legIndex < runCount; legIndex += 1) {
        let remainingFuelNeed = fuelPerLeg

        for (const fuelType of FUEL_TYPES) {
          if (remainingFuelNeed <= 0) break
          const available = remainingFuelInventory[fuelType] || 0
          const consume = Math.min(available, remainingFuelNeed)
          remainingFuelNeed = Math.round((remainingFuelNeed - consume) * 1000) / 1000
        }

        const isOutbound = legIndex % 2 === 0
        const routeLabel = isOutbound ? `${trip.fromName} -> ${trip.toName}` : `${trip.toName} -> ${trip.fromName}`

        if (remainingFuelNeed > 0) {
          entries.push({
            id: `${trip.id}-${legIndex + 1}-abandoned`,
            serial: tripSerial,
            routeLabel,
            runLabel: `Trip ${legIndex + 1}`,
            passengerCount: 0,
            ticketPrice,
            cost: 0,
            income: 0,
            status: 'Abandoned (fuel finished)',
          })
          tripSerial += 1
          continue
        }

        let fuelToConsume = fuelPerLeg
        for (const fuelType of FUEL_TYPES) {
          if (fuelToConsume <= 0) break
          const available = remainingFuelInventory[fuelType] || 0
          const consume = Math.min(available, fuelToConsume)
          remainingFuelInventory[fuelType] = Math.round((available - consume) * 1000) / 1000
          fuelToConsume = Math.round((fuelToConsume - consume) * 1000) / 1000
        }

        const passengerCount = calculateTripPassengerCount(ticketPrice, vehicleCapacity, pricing)
        const income = Math.round(passengerCount * ticketPrice * trustFactor * 100) / 100
        entries.push({
          id: `${trip.id}-${legIndex + 1}`,
          serial: tripSerial,
          routeLabel,
          runLabel: `Trip ${legIndex + 1}`,
          passengerCount,
          ticketPrice,
          cost: Math.round(perLegFuelCost * 100) / 100,
          income,
          status: 'Completed',
        })
        tripSerial += 1
      }
    }

    const totalPassengers = entries.reduce((sum, row) => sum + row.passengerCount, 0)
    const totalIncome = Math.round(entries.reduce((sum, row) => sum + row.income, 0) * 100) / 100
    const totalCost = Math.round(entries.reduce((sum, row) => sum + (row.cost || 0), 0) * 100) / 100
    const totalNet = Math.round((totalIncome - totalCost) * 100) / 100
    const abandonedTrips = entries.filter((row) => row.status !== 'Completed').length

    return {
      day: dayNumber,
      entries,
      totalPassengers,
      totalIncome,
      totalCost,
      totalNet,
      abandonedTrips,
      remainingFuelInventory,
    }
  }

  function handleEndDay() {
    const report = buildDailyTripReport(currentDay)
    setDailyTripReport(report)
    setIsEndDayReportOpen(true)
    if (report.totalIncome > 0) {
      dispatch(adjustCash(report.totalIncome))
    }
    dispatch(setFuelInventory(report.remainingFuelInventory))
    dispatch(
      upsertFinanceDailySnapshot({
        day: currentDay,
        income: report.totalIncome,
        cost: report.totalCost,
        net: report.totalNet,
      })
    )

    const nextDay = currentDay + 1
    const nextWeek = Math.floor((nextDay - 1) / 7) + 1

    dispatch(setCurrentDayAndWeek({ currentDay: nextDay, currentWeek: nextWeek }))
    const nextPrices = {}

    for (const fuelType of FUEL_TYPES) {
      const currentPrice = fuelPrices[fuelType] ?? INITIAL_FUEL_PRICE_PER_LITRE[fuelType]
      const factor = 1 + (Math.random() * 2 - 1) * DAILY_FUEL_PRICE_SWING
      nextPrices[fuelType] = Math.max(0.01, Math.round(currentPrice * factor * 1000) / 1000)
    }

    dispatch(setFuelPrices(nextPrices))

    if (routePermitBlockedWeek !== null && routePermitBlockedWeek < nextWeek) {
      dispatch(setRoutePermitBlockedWeek(null))
      dispatch(setRoutePermitStatusMessage('A new week has started. You can apply for route permit again.'))
    }
  }

  function handleBuildOrUpgradeOffice() {
    if (!officeState.spotId) {
      dispatch(setOfficeStatusMessage('Select an office spot first.'))
      return
    }

    if (!nextOfficeUpgrade) {
      dispatch(setOfficeStatusMessage('Office is already at maximum level.'))
      return
    }

    if (cash < nextOfficeUpgrade.cost) {
      dispatch(setOfficeStatusMessage(`Not enough cash for office upgrade to level ${nextOfficeUpgrade.level}.`))
      return
    }

    dispatch(adjustCash(-nextOfficeUpgrade.cost))
    dispatch(setOfficeStateData({
      ...officeState,
      officeLevel: officeState.officeLevel + 1,
    }))

    const officeArea = areaById.get(Number(officeState.spotId))
    dispatch(
      setOfficeStatusMessage(
        `Office upgraded to level ${nextOfficeUpgrade.level} (${nextOfficeUpgrade.name}) at ${officeArea?.name || 'selected location'}.`
      )
    )
  }

  function handleBuildOrUpgradeDepot() {
    if (!officeState.spotId || officeState.officeLevel === 0) {
      dispatch(setParkingStatusMessage('Build office first before building depot.'))
      return
    }

    if (!nextDepotUpgrade) {
      dispatch(setParkingStatusMessage('Depot is already at maximum level.'))
      return
    }

    if (cash < nextDepotUpgrade.cost) {
      dispatch(setParkingStatusMessage(`Insufficient cash to upgrade depot to level ${nextDepotUpgrade.level}.`))
      return
    }

    dispatch(adjustCash(-nextDepotUpgrade.cost))
    dispatch(setOfficeStateData({
      ...officeState,
      depotLevel: officeState.depotLevel + 1,
    }))
    dispatch(
      setParkingStatusMessage(
        `Depot upgraded to level ${nextDepotUpgrade.level} (${nextDepotUpgrade.capacity} car capacity).`
      )
    )
  }

  function handleBuildOrUpgradeOilFacility() {
    if (!officeState.spotId || officeState.officeLevel === 0) {
      dispatch(setFuelStatusMessage('Build office first before building fuel tank.'))
      return
    }

    if (!nextOilFacilityUpgrade) {
      dispatch(setFuelStatusMessage('Oil facility is already at maximum level.'))
      return
    }

    if (cash < nextOilFacilityUpgrade.cost) {
      dispatch(setFuelStatusMessage(`Insufficient cash to upgrade oil facility to level ${nextOilFacilityUpgrade.level}.`))
      return
    }

    dispatch(adjustCash(-nextOilFacilityUpgrade.cost))
    dispatch(setOfficeStateData({
      ...officeState,
      oilFacilityLevel: officeState.oilFacilityLevel + 1,
    }))
    dispatch(
      setFuelStatusMessage(
        `Oil facility upgraded to level ${nextOilFacilityUpgrade.level} (${nextOilFacilityUpgrade.capacityLitres.toLocaleString()}L storage).`
      )
    )
  }

  function handleBuyFuel() {
    if (!selectedFuelType || selectedFuelPrice <= 0) {
      dispatch(setFuelStatusMessage('Please select a valid fuel type.'))
      return
    }

    const litresToBuy = Math.round(purchasePreview.litres * 1000) / 1000
    const purchaseCost = Math.round(purchasePreview.cost * 1000) / 1000

    if (litresToBuy <= 0 || purchaseCost <= 0) {
      dispatch(setFuelStatusMessage('Please enter a valid amount to buy fuel.'))
      return
    }
    if (litresToBuy < MIN_FUEL_BUY_LITRES) {
      dispatch(setFuelStatusMessage(`Minimum fuel purchase is ${MIN_FUEL_BUY_LITRES.toFixed(2)} litre.`))
      return
    }

    if (purchaseCost > cash) {
      dispatch(setFuelStatusMessage('Insufficient cash for this fuel purchase.'))
      return
    }

    const projectedFuelTotal = totalFuelInStock + litresToBuy
    if (projectedFuelTotal > fuelStorageCapacity) {
      dispatch(setFuelStatusMessage('Fuel storage capacity exceeded. Upgrade oil facility or buy less fuel.'))
      return
    }

    dispatch(
      setFuelInventory({
        ...fuelInventory,
        [selectedFuelType]: Math.round(((fuelInventory[selectedFuelType] || 0) + litresToBuy) * 1000) / 1000,
      })
    )

    dispatch(adjustCash(-purchaseCost))
    dispatch(
      setFuelStatusMessage(
        `Purchased ${litresToBuy.toFixed(2)} litre ${selectedFuelType} for ${formatMoney(purchaseCost)}. Current storage: ${(totalFuelInStock + litresToBuy).toFixed(2)} / ${fuelStorageCapacity.toFixed(0)} L.`
      )
    )
  }

  function handleSellFuel() {
    if (!selectedFuelType || selectedFuelSellPrice <= 0) {
      dispatch(setFuelStatusMessage('Please select a valid fuel type to sell.'))
      return
    }

    const availableLitres = fuelInventory[selectedFuelType] ?? 0
    const litresToSell = Math.round(sellPreview.litres * 1000) / 1000
    const saleValue = Math.round(sellPreview.proceeds * 1000) / 1000

    if (litresToSell <= 0 || saleValue <= 0) {
      dispatch(setFuelStatusMessage('Please enter a valid amount to sell fuel.'))
      return
    }

    if (litresToSell > availableLitres) {
      dispatch(setFuelStatusMessage(`Insufficient ${selectedFuelType} stock. You only have ${availableLitres.toFixed(2)} L.`))
      return
    }

    dispatch(
      setFuelInventory({
        ...fuelInventory,
        [selectedFuelType]: Math.round(((fuelInventory[selectedFuelType] || 0) - litresToSell) * 1000) / 1000,
      })
    )
    dispatch(adjustCash(saleValue))
    dispatch(
      setFuelStatusMessage(
        `Sold ${litresToSell.toFixed(2)} litre ${selectedFuelType} for ${formatMoney(saleValue)} at ${formatMoney(selectedFuelSellPrice)} per litre (1% service charge applied).`
      )
    )
  }

  function completeVehiclePurchase(vehicleTemplate, logoPlacement = null) {
    const vehiclePrice = vehicleTemplate.carPrice

    const nextVehicle = {
      id: crypto.randomUUID(),
      name: vehicleTemplate.carName,
      type: vehicleTemplate.carType,
      capacity: vehicleTemplate.carPessengerCapacity,
      lifespan: vehicleTemplate.carLifespan,
      fuelType: vehicleTemplate.carFuelType,
      fuelTankCapacity: vehicleTemplate.fuelTankCapacity || 0,
      price: vehiclePrice,
      img: vehicleTemplate.img || `/cars/${vehicleTemplate.id}.jpg`,
      logoPlacement,
    }

    setVehicles((prev) => [...prev, nextVehicle])
    dispatch(adjustCash(-vehiclePrice))
  }

  function handleBuyVehicle(vehicleTemplate) {
    const vehiclePrice = vehicleTemplate.carPrice
    if (totalVehicleHoldingCapacity <= 0) {
      dispatch(setVehiclePurchaseStatusMessage('Build at least one parking facility or a depot before buying vehicles.'))
      return
    }

    if (vehicles.length >= totalVehicleHoldingCapacity) {
      dispatch(
        setVehiclePurchaseStatusMessage(
          `No free holding capacity. Capacity ${totalVehicleHoldingCapacity}, owned ${vehicles.length}. Build or upgrade parking/depot.`
        )
      )
      return
    }

    if (cash < vehiclePrice) {
      dispatch(setVehiclePurchaseStatusMessage('Insufficient cash for this vehicle.'))
      return
    }

    dispatch(setVehiclePurchaseStatusMessage(''))

    const vehicleType = vehicleTemplate.carType
    const alreadyOwnedType = vehicles.some((vehicle) => vehicle.type === vehicleType)
    const existingPlacement = typeLogoPlacements[vehicleType]

    if (!alreadyOwnedType && !existingPlacement) {
      dispatch(setPendingVehiclePurchase(vehicleTemplate))
      dispatch(setIsLogoPlacementOpen(true))
      return
    }

    completeVehiclePurchase(vehicleTemplate, existingPlacement || null)
  }

  function handleConfirmLogoPlacement(placement) {
    if (!pendingVehiclePurchase) {
      return
    }

    const vehicleType = pendingVehiclePurchase.carType
    dispatch(setTypeLogoPlacement({ vehicleType, placement }))

    completeVehiclePurchase(pendingVehiclePurchase, placement)
    dispatch(clearLogoPlacementFlow())
  }

  function handleCloseLogoPlacement() {
    dispatch(clearLogoPlacementFlow())
  }

  function handleSidebarAction(actionKey) {
    if (!actionAvailability[actionKey]?.enabled) {
      return
    }

    dispatch(setActiveAction(actionKey))
  }

  function handleUnlockOfficeAndGo() {
    dispatch(setOfficeTabUnlocked(true))
    dispatch(setActiveAction('buildOffice'))
  }

  function handleGoToAction(actionKey) {
    if (!actionAvailability[actionKey]?.enabled) {
      return
    }

    const manageOfficeViewByAction = {
      buyVehicles: 'buyVehicles',
      getRoutePermit: 'getRoutePermit',
      buyFuel: 'buyFuel',
      showCompetitors: 'showCompetitors',
      seeRoadNetwork: 'seeRoadNetwork',
      seeTrafficDemand: 'seeTrafficDemand',
      showOwnedVehicles: 'showOwnedVehicles',
      contactHospitality: 'contactHospitality',
      buildBusStop: 'buildBusStop',
    }

    if (manageOfficeViewByAction[actionKey]) {
      dispatch(setManageOfficeView(manageOfficeViewByAction[actionKey]))
      dispatch(setActiveAction('manageOffice'))
      return
    }

    dispatch(setActiveAction(actionKey))
  }

  function handleBuildBusStop(nodeIdOverride = null) {
    const nodeId = Number(nodeIdOverride || selectedBusStopNodeId)

    if (!nodeId) {
      dispatch(setBusStopStatusMessage('Select an eligible node first.'))
      return
    }

    if (!eligibleBusStopNodeIds.includes(nodeId)) {
      dispatch(setBusStopStatusMessage('Bus stop can only be built on a node covered by obtained route permits.'))
      return
    }

    if (busStops.some((busStop) => busStop.nodeId === nodeId)) {
      dispatch(setBusStopStatusMessage('A bus stop already exists on this node.'))
      return
    }

    const area = areaById.get(nodeId)
    const cost = calculateBusStopCost(area)

    if (cash < cost) {
      dispatch(setBusStopStatusMessage('Insufficient cash to build bus stop on selected node.'))
      return
    }

    dispatch(adjustCash(-cost))
    dispatch(
      addBusStop({
        id: crypto.randomUUID(),
        nodeId,
        nodeName: area?.name || `#${nodeId}`,
        cost,
      })
    )

    dispatch(setBusStopStatusMessage(`Bus stop built at ${area?.name || `#${nodeId}`} for ${formatMoney(cost)}.`))
    dispatch(setSelectedBusStopNodeId(''))
  }

  function handleHireStaffMember(staffType, selectedCandidateName) {
    const staffConfig = {
      driver: {
        label: 'Driver',
        pool: availableDriverPool,
        onHire: (candidate) => dispatch(addHiredDriver(candidate)),
      },
      helper: {
        label: 'Helper',
        pool: availableHelperPool,
        onHire: (candidate) => dispatch(addHiredHelper(candidate)),
      },
      officeClerk: {
        label: 'Office Clerk',
        pool: availableOfficeClerkPool,
        onHire: (candidate) => dispatch(addHiredOfficeClerk(candidate)),
      },
    }[staffType]

    if (!staffConfig) return
    if (staffConfig.pool.length === 0) {
      dispatch(setHiringStatusMessage(`No ${staffConfig.label.toLowerCase()} available right now.`))
      return
    }
    if (!selectedCandidateName) {
      dispatch(setHiringStatusMessage(`Select a ${staffConfig.label.toLowerCase()} first.`))
      return
    }

    const candidate = staffConfig.pool.find((staff) => staff.name === selectedCandidateName)
    if (!candidate) {
      dispatch(setHiringStatusMessage(`Selected ${staffConfig.label.toLowerCase()} is no longer available.`))
      return
    }

    staffConfig.onHire(candidate)
    dispatch(setHiringStatusMessage(`${candidate.name} joined as ${staffConfig.label}.`))
  }

  function handleRunPromotion(optionId) {
    const option = PROMOTION_OPTIONS.find((item) => item.id === optionId)
    if (!option) return

    if (selectedPromotionScope === 'district' && !selectedPromotionDistrictId) {
      dispatch(setPromotionStatusMessage('Select a district for district-level promotion.'))
      return
    }

    const scopeMultiplier = selectedPromotionScope === 'nationwide' ? 3 : 1
    const effectiveCost = Math.round(option.cost * scopeMultiplier * 100) / 100
    const effectiveReachBoost = option.reachBoost * scopeMultiplier

    if (cash < effectiveCost) {
      dispatch(setPromotionStatusMessage(`Not enough cash to run ${option.name}.`))
      return
    }

    const districtName = areaById.get(Number(selectedPromotionDistrictId))?.name
    const targetLabel = selectedPromotionScope === 'nationwide' ? 'Nationwide' : districtName || 'Selected district'

    dispatch(adjustCash(-effectiveCost))
    dispatch(applyPromotionResult({ reachBoost: effectiveReachBoost, spend: effectiveCost }))
    dispatch(
      setPromotionStatusMessage(
        `${option.name} launched for ${targetLabel}. Reach +${effectiveReachBoost}. Budget used: ${formatMoney(effectiveCost)}.`
      )
    )
  }

  function handleBuildOrUpgradeParking() {
    if (officeState.officeLevel === 0) {
      dispatch(setParkingStatusMessage('Build your head office first before managing parking facilities.'))
      return
    }

    const nodeId = Number(selectedParkingAreaId)
    if (!nodeId || !selectedParkingArea || !parkingBuildPreview || !selectedParkingTier) {
      dispatch(setParkingStatusMessage('Select parking area and size first.'))
      return
    }

    if (parkingBuildPreview.mode === 'none') {
      dispatch(setParkingStatusMessage('Selected area already has this parking size or larger. Choose a bigger size to upgrade.'))
      return
    }

    if (cash < parkingBuildPreview.cost) {
      dispatch(setParkingStatusMessage('Insufficient cash for this parking action.'))
      return
    }

    dispatch(adjustCash(-parkingBuildPreview.cost))

    if (selectedAreaParkingFacility) {
      dispatch(
        setParkingFacilities(
          parkingFacilities.map((facility) =>
          facility.nodeId === nodeId
            ? {
                ...facility,
                sizeTierId: selectedParkingTier.id,
                sizeTierLabel: selectedParkingTier.label,
                capacity: parkingBuildPreview.targetCapacity,
                totalInvested: facility.totalInvested + parkingBuildPreview.cost,
              }
            : facility
          )
        )
      )
      dispatch(
        setParkingStatusMessage(
          `Parking at ${selectedParkingArea.name} upgraded to ${selectedParkingTier.label} (${parkingBuildPreview.targetCapacity} cars).`
        )
      )
      return
    }

    dispatch(
      setParkingFacilities([
        {
          id: crypto.randomUUID(),
          nodeId,
          nodeName: selectedParkingArea.name,
          sizeTierId: selectedParkingTier.id,
          sizeTierLabel: selectedParkingTier.label,
          capacity: parkingBuildPreview.targetCapacity,
          totalInvested: parkingBuildPreview.cost,
        },
        ...parkingFacilities,
      ])
    )
    dispatch(
      setParkingStatusMessage(
        `${selectedParkingTier.label} built at ${selectedParkingArea.name} with capacity ${parkingBuildPreview.targetCapacity} cars.`
      )
    )
  }

  function handleSetUpTrip() {
    const ticketPrice = Number(tripTicketPriceInput)

    if (!tripReadiness.canSetUp) {
      dispatch(setTripStatusMessage('Trip requirements are not fulfilled yet.'))
      return
    }
    if (!selectedTripPermit || !selectedTripVehicle || !selectedTripDriver) {
      dispatch(setTripStatusMessage('Select permit, vehicle, and driver to set up trip.'))
      return
    }
    if (assignedTripVehicleIds.has(selectedTripVehicle.id)) {
      dispatch(setTripStatusMessage('Selected vehicle is already assigned to another trip.'))
      return
    }
    if (assignedTripDriverNames.has(selectedTripDriver.name)) {
      dispatch(setTripStatusMessage('Selected driver is already assigned to another trip.'))
      return
    }
    if (selectedTripHelper?.name && assignedTripHelperNames.has(selectedTripHelper.name)) {
      dispatch(setTripStatusMessage('Selected helper is already assigned to another trip.'))
      return
    }
    if (!Number.isFinite(ticketPrice) || ticketPrice <= 0) {
      dispatch(setTripStatusMessage('Enter a valid ticket price.'))
      return
    }
    if (tripFuelRequiredLitres <= 0) {
      dispatch(setTripStatusMessage('Selected route is invalid for trip fuel calculation.'))
      return
    }

    dispatch(setTripCountInput('1'))
    dispatch(setTripStatusMessage(''))
    dispatch(setShowTripCountStep(true))
  }

  function handleConfirmTripSetup() {
    const tripCount = Number(tripCountInput)
    if (!Number.isInteger(tripCount) || tripCount < 1 || tripCount > maxTripsAllowedByDriverHours) {
      dispatch(setTripStatusMessage(`Enter a valid number of trips between 1 and ${maxTripsAllowedByDriverHours}.`))
      return
    }

    const ticketPrice = Number(tripTicketPriceInput)
    const totalFuelNeeded = Math.round(tripFuelRequiredLitres * tripCount * 1000) / 1000
    const outboundTripCount = Math.ceil(tripCount / 2)
    const returnTripCount = Math.floor(tripCount / 2)

    const nextTrip = {
      id: editingTripId || crypto.randomUUID(),
      permitId: selectedTripPermit.id,
      routeLabel: `${selectedTripPermit.fromName} -> ${selectedTripPermit.toName}`,
      fromName: selectedTripPermit.fromName,
      toName: selectedTripPermit.toName,
      vehicleId: selectedTripVehicle.id,
      vehicleName: selectedTripVehicle.name,
      vehicleCapacity: selectedTripVehicle.capacity,
      driverName: selectedTripDriver.name,
      driverHonesty: selectedTripDriver.honesty || 0,
      helperName: selectedTripHelper?.name || '',
      helperHonesty: selectedTripHelper?.honesty || 0,
      ticketPrice,
      hasCompetitorPricing: selectedTripRoutePricingSummary.hasAnyPricing,
      competitorMinPrice: competitorMinTicketPrice,
      competitorMaxPrice: competitorMaxTicketPrice,
      competitorAvgPrice: averageCompetitorTicketPrice,
      fuelPerLegLitres: tripFuelRequiredLitres,
      requiredFuel: totalFuelNeeded,
      fuelType: tripFuelType,
      fuelCost: Math.round(totalFuelNeeded * tripFuelUnitPrice * 100) / 100,
      tripCount,
      outboundTripCount,
      returnTripCount,
      durationHoursPerTrip: tripDurationHours,
    }

    if (editingTripId) {
      dispatch(updateConfiguredTrip({ id: editingTripId, trip: nextTrip }))
    } else {
      dispatch(addConfiguredTrip(nextTrip))
    }
    dispatch(
      setTripStatusMessage(
        `${editingTripId ? 'Trip updated' : 'Trip set up'}: ${nextTrip.routeLabel} — ${tripCount} one-way trip${tripCount > 1 ? 's' : ''} per day (${outboundTripCount} outbound, ${returnTripCount} return).`
      )
    )
    dispatch(setSelectedTripVehicleId(''))
    dispatch(setSelectedTripDriverName(''))
    dispatch(setSelectedTripHelperName(''))
    dispatch(setSelectedTripPermitId(''))
    dispatch(setTripTicketPriceInput('5'))
    dispatch(setTripCountInput('1'))
    dispatch(setShowTripCountStep(false))
    dispatch(setEditingTripId(''))
  }

  function handleEditConfiguredTrip(tripId) {
    const trip = trips.find((item) => item.id === tripId)
    if (!trip) {
      dispatch(setTripStatusMessage('Selected trip could not be found.'))
      return
    }

    dispatch(setEditingTripId(trip.id))
    dispatch(setSelectedTripPermitId(trip.permitId || ''))
    dispatch(setSelectedTripVehicleId(trip.vehicleId || ''))
    dispatch(setSelectedTripDriverName(trip.driverName || ''))
    dispatch(setSelectedTripHelperName(trip.helperName || ''))
    dispatch(setTripTicketPriceInput(String(trip.ticketPrice ?? '5')))
    dispatch(setTripCountInput(String(trip.tripCount ?? 1)))
    dispatch(setShowTripCountStep(true))
    dispatch(setTripStatusMessage(''))
  }

  function handleDeleteConfiguredTrip(tripId) {
    dispatch(removeConfiguredTrip(tripId))
    if (editingTripId === tripId) {
      dispatch(setSelectedTripPermitId(''))
      dispatch(setSelectedTripVehicleId(''))
      dispatch(setSelectedTripDriverName(''))
      dispatch(setSelectedTripHelperName(''))
      dispatch(setTripTicketPriceInput('5'))
      dispatch(setTripCountInput('1'))
      dispatch(setShowTripCountStep(false))
    }
    dispatch(setTripStatusMessage('Configured trip deleted.'))
  }

  function handleApplyRoutePermit() {
    const fromId = Number(permitFromId)
    const toId = Number(permitToId)
    if (!fromId || !toId || fromId === toId || !estimatedPermit || estimatedPermit.totalFee > cash) {
      return
    }

    if (routePermitBlockedWeek === currentWeek) {
      dispatch(setRoutePermitStatusMessage('Your permit request was rejected this week. Try again next week.'))
      return
    }

    const isApproved = Math.random() < PERMIT_APPROVAL_CHANCE_PER_DAY
    if (!isApproved) {
      dispatch(setRoutePermitBlockedWeek(currentWeek))
      dispatch(setRoutePermitStatusMessage('Permit application rejected for today. Further applications are blocked this week.'))
      dispatch(setIsApplyingPermit(false))
      return
    }

    const nodePath = estimatedPermit.nodePath || []
    const pathAreas = nodePath.map((nodeId) => areaById.get(nodeId))
    const pathSegments = estimatedPermit.segments || []
    const breakdownItems = estimatedPermit.breakdown?.items || []
    const existingPairKeys = new Set(
      obtainedRoutePermits.map((permit) => {
        const a = Number(permit.fromId)
        const b = Number(permit.toId)
        return a < b ? `${a}-${b}` : `${b}-${a}`
      })
    )

    let autoGrantedSubsetCount = 0

    for (let startIndex = 0; startIndex < nodePath.length - 1; startIndex += 1) {
      for (let endIndex = startIndex + 1; endIndex < nodePath.length; endIndex += 1) {
        const segmentFromId = nodePath[startIndex]
        const segmentToId = nodePath[endIndex]
        const pairKey =
          segmentFromId < segmentToId ? `${segmentFromId}-${segmentToId}` : `${segmentToId}-${segmentFromId}`

        if (existingPairKeys.has(pairKey)) {
          continue
        }

        const subNodePath = nodePath.slice(startIndex, endIndex + 1)
        const subPathNames = pathAreas
          .slice(startIndex, endIndex + 1)
          .map((area, index) => area?.name || `#${subNodePath[index]}`)
        const subSegments = pathSegments.slice(startIndex, endIndex)
        const subFee = Math.round(
          breakdownItems
            .slice(startIndex, endIndex)
            .reduce((sum, item) => sum + (Number(item.stepTotal) || 0), 0)
        )

        dispatch(
          addObtainedRoutePermit({
            id: crypto.randomUUID(),
            fromId: segmentFromId,
            toId: segmentToId,
            fromName: areaById.get(segmentFromId)?.name || 'Unknown',
            toName: areaById.get(segmentToId)?.name || 'Unknown',
            totalFee: subFee,
            pathNames: subPathNames,
            nodePath: subNodePath,
            segments: subSegments,
          })
        )

        existingPairKeys.add(pairKey)
        if (startIndex !== 0 || endIndex !== nodePath.length - 1) {
          autoGrantedSubsetCount += 1
        }
      }
    }

    dispatch(adjustCash(-estimatedPermit.totalFee))
    dispatch(
      setRoutePermitStatusMessage(
        autoGrantedSubsetCount > 0
          ? `Permit approved. ${formatMoney(estimatedPermit.totalFee)} deducted from cash. ${autoGrantedSubsetCount} subset route permit${autoGrantedSubsetCount > 1 ? 's' : ''} auto-granted.`
          : `Permit approved. ${formatMoney(estimatedPermit.totalFee)} deducted from cash.`
      )
    )

    dispatch(setPermitFromId(''))
    dispatch(setPermitToId(''))
    dispatch(setIsApplyingPermit(false))
  }

  function renderFuelTradingContent(idPrefix) {
    return (
      <FuelTradingContent
        idPrefix={idPrefix}
        currentDay={currentDay}
        fuelHistoryGraphData={fuelHistoryGraphData}
        formatMoney={formatMoney}
        fuelTypes={FUEL_TYPES}
        fuelLineColorByType={FUEL_LINE_COLOR_BY_TYPE}
        fuelPrices={fuelPrices}
        fuelInventory={fuelInventory}
        fuelSellServiceChargeRate={FUEL_SELL_SERVICE_CHARGE_RATE}
        totalFuelInStock={totalFuelInStock}
        fuelStorageCapacity={fuelStorageCapacity}
        minFuelBuyLitres={MIN_FUEL_BUY_LITRES}
        selectedFuelType={selectedFuelType}
        setSelectedFuelType={(fuelType) => dispatch(setSelectedFuelType(fuelType))}
        buyFuelMode={buyFuelMode}
        setBuyFuelMode={(mode) => dispatch(setBuyFuelMode(mode))}
        fuelLitreInput={fuelLitreInput}
        setFuelLitreInput={(value) => dispatch(setFuelLitreInput(value))}
        fuelPriceInput={fuelPriceInput}
        setFuelPriceInput={(value) => dispatch(setFuelPriceInput(value))}
        purchasePreview={purchasePreview}
        selectedFuelSellPrice={selectedFuelSellPrice}
        sellFuelMode={sellFuelMode}
        setSellFuelMode={(mode) => dispatch(setSellFuelMode(mode))}
        sellFuelLitreInput={sellFuelLitreInput}
        setSellFuelLitreInput={(value) => dispatch(setSellFuelLitreInput(value))}
        sellFuelPriceInput={sellFuelPriceInput}
        setSellFuelPriceInput={(value) => dispatch(setSellFuelPriceInput(value))}
        sellPreview={sellPreview}
        onBuyFuel={handleBuyFuel}
        onSellFuel={handleSellFuel}
        fuelStatusMessage={fuelStatusMessage}
      />
    )
  }

  function renderActivePanel() {
    if (activeAction === 'seeRoadNetwork') {
      return <BangladeshRoadMap highlightedRouteNodeIds={[]} />
    }

    if (activeAction === 'buyFuel') {
      return (
        <section className="map-panel">
          <div className="panel-card">
            <h2>Buy Fuel</h2>
            {renderFuelTradingContent('fuel-main')}
          </div>
        </section>
      )
    }

    if (activeAction === 'buyVehicles') {
      return (
        <section className="map-panel">
          <div className="panel-card">
            <h2>Buy Vehicles</h2>
            <p>
              Vehicle holding capacity: {vehicles.length} / {totalVehicleHoldingCapacity} (remaining {remainingVehicleSlots})
            </p>
            {vehiclePurchaseStatusMessage ? <p className="empty-text">{vehiclePurchaseStatusMessage}</p> : null}
            <BuyVehicleModal embedded availableCash={cash} onBuy={handleBuyVehicle} formatMoney={formatMoney} />
          </div>
        </section>
      )
    }

    if (activeAction === 'buildOffice') {
      return (
        <BuildOfficePanel
          officeState={officeState}
          setOfficeState={(updater) => {
            const nextState = typeof updater === 'function' ? updater(officeState) : updater
            dispatch(setOfficeStateData(nextState))
          }}
          orderedAreas={orderedAreas}
          areaById={areaById}
          currentOfficeUpgrade={currentOfficeUpgrade}
          currentDepotUpgrade={currentDepotUpgrade}
          currentOilFacilityUpgrade={currentOilFacilityUpgrade}
          nextOfficeUpgrade={nextOfficeUpgrade}
          nextDepotUpgrade={nextDepotUpgrade}
          nextOilFacilityUpgrade={nextOilFacilityUpgrade}
          fuelStorageCapacity={fuelStorageCapacity}
          depotCapacity={depotCapacity}
          totalParkingCapacity={totalParkingCapacity}
          totalVehicleHoldingCapacity={totalVehicleHoldingCapacity}
          selectedParkingAreaId={selectedParkingAreaId}
          setSelectedParkingAreaId={(areaId) => dispatch(setSelectedParkingAreaId(areaId))}
          selectedParkingSizeTierId={selectedParkingSizeTierId}
          setSelectedParkingSizeTierId={(tierId) => dispatch(setSelectedParkingSizeTierId(tierId))}
          parkingSizeOptions={PARKING_SIZE_OPTIONS}
          parkingBuildPreview={parkingBuildPreview}
          selectedParkingArea={selectedParkingArea}
          cash={cash}
          selectedAreaParkingFacility={selectedAreaParkingFacility}
          infrastructureMapMarkers={infrastructureMapMarkers}
          purchasedPermitRoutePaths={purchasedPermitRoutePaths}
          formatMoney={formatMoney}
          onBuildOrUpgradeOffice={handleBuildOrUpgradeOffice}
          onBuildOrUpgradeDepot={handleBuildOrUpgradeDepot}
          onBuildOrUpgradeOilFacility={handleBuildOrUpgradeOilFacility}
          onBuildOrUpgradeParking={handleBuildOrUpgradeParking}
        />
      )
    }

    if (activeAction === 'manageOffice') {
      return (
        <ManageOfficePanel
          manageOfficeView={manageOfficeView}
          actionAvailability={actionAvailability}
          onManageOfficeViewChange={(view) => dispatch(setManageOfficeView(view))}
          hiredDrivers={hiredDrivers}
          hiredHelpers={hiredHelpers}
          hiredOfficeClerks={hiredOfficeClerks}
          hiringStatusMessage={hiringStatusMessage}
          availableDriverPool={availableDriverPool}
          availableHelperPool={availableHelperPool}
          availableOfficeClerkPool={availableOfficeClerkPool}
          formatMoney={formatMoney}
          onHireStaffMember={handleHireStaffMember}
          selectedPromotionScope={selectedPromotionScope}
          selectedPromotionDistrictId={selectedPromotionDistrictId}
          orderedAreas={orderedAreas}
          promotionOptions={PROMOTION_OPTIONS}
          cash={cash}
          promotionReach={promotionReach}
          promotionStatusMessage={promotionStatusMessage}
          onPromotionScopeChange={(scope) => dispatch(setSelectedPromotionScope(scope))}
          onPromotionDistrictChange={(districtId) => dispatch(setSelectedPromotionDistrictId(districtId))}
          onRunPromotion={handleRunPromotion}
          officeFinanceSummary={officeFinanceSummary}
          latestDailyFinance={latestDailyFinance}
          financeGraphData={financeGraphData}
          financeTrendRows={financeTrendRows}
          vehicles={vehicles}
          totalVehicleHoldingCapacity={totalVehicleHoldingCapacity}
          remainingVehicleSlots={remainingVehicleSlots}
          vehiclePurchaseStatusMessage={vehiclePurchaseStatusMessage}
          onBuyVehicle={handleBuyVehicle}
          renderFuelTradingContent={renderFuelTradingContent}
          selectedTrafficFromId={selectedTrafficFromId}
          trafficRows={trafficRows}
          onSelectedTrafficFromIdChange={(trafficId) => dispatch(setSelectedTrafficFromId(trafficId))}
          routePermitBlockedWeek={routePermitBlockedWeek}
          currentWeek={currentWeek}
          routePermitStatusMessage={routePermitStatusMessage}
          isApplyingPermit={isApplyingPermit}
          setRoutePermitStatusMessage={(message) => dispatch(setRoutePermitStatusMessage(message))}
          setIsApplyingPermit={(isOpen) => dispatch(setIsApplyingPermit(isOpen))}
          permitFromId={permitFromId}
          permitToId={permitToId}
          setPermitFromId={(fromId) => dispatch(setPermitFromId(fromId))}
          setPermitToId={(toId) => dispatch(setPermitToId(toId))}
          estimatedPermit={estimatedPermit}
          areaById={areaById}
          competitorOperations={competitorOperations}
          handleApplyRoutePermit={handleApplyRoutePermit}
          obtainedRoutePermits={obtainedRoutePermits}
          selectedCompetitor={selectedCompetitor}
          onSelectedCompetitorChange={(competitorId) => dispatch(setSelectedCompetitorId(competitorId))}
          profile={profile}
          busStopBaseCost={BUS_STOP_BASE_COST}
          busStopDivisionExtra={BUS_STOP_DIVISION_EXTRA}
          busStopTouristExtra={BUS_STOP_TOURIST_EXTRA}
          busStopCapitalExtra={BUS_STOP_CAPITAL_EXTRA}
          eligibleBusStopNodeIds={eligibleBusStopNodeIds}
          selectedBusStopNodeId={selectedBusStopNodeId}
          busStops={busStops}
          selectedBusStopArea={selectedBusStopArea}
          selectedBusStopCost={selectedBusStopCost}
          onSelectedBusStopNodeIdChange={(nodeId) => dispatch(setSelectedBusStopNodeId(nodeId))}
          onBuildBusStop={handleBuildBusStop}
          busStopStatusMessage={busStopStatusMessage}
        />
      )
    }
    if (activeAction === 'setUpTrip') {
      return (
        <SetUpTripPanel
          selectedTripPermitId={selectedTripPermitId}
          setSelectedTripPermitId={(permitId) => dispatch(setSelectedTripPermitId(permitId))}
          obtainedRoutePermits={obtainedRoutePermits}
          selectedTripVehicleId={selectedTripVehicleId}
          setSelectedTripVehicleId={(vehicleId) => dispatch(setSelectedTripVehicleId(vehicleId))}
          vehicles={vehicles}
          assignedTripVehicleIds={assignedTripVehicleIds}
          selectedTripDriverName={selectedTripDriverName}
          setSelectedTripDriverName={(driverName) => dispatch(setSelectedTripDriverName(driverName))}
          hiredDrivers={hiredDrivers}
          assignedTripDriverNames={assignedTripDriverNames}
          selectedTripHelperName={selectedTripHelperName}
          setSelectedTripHelperName={(helperName) => dispatch(setSelectedTripHelperName(helperName))}
          hiredHelpers={hiredHelpers}
          assignedTripHelperNames={assignedTripHelperNames}
          selectedTripPermit={selectedTripPermit}
          selectedTripRoutePricingSummary={selectedTripRoutePricingSummary}
          formatMoney={formatMoney}
          competitorMinTicketPrice={competitorMinTicketPrice}
          competitorMaxTicketPrice={competitorMaxTicketPrice}
          averageCompetitorTicketPrice={averageCompetitorTicketPrice}
          tripReadiness={tripReadiness}
          firstTripRequirementActionKey={firstTripRequirementActionKey}
          handleUnlockOfficeAndGo={handleUnlockOfficeAndGo}
          handleGoToAction={handleGoToAction}
          selectedTripPermitIdAndVehicleIdReady={Boolean(selectedTripPermitId && selectedTripVehicleId)}
          tripFuelRequiredLitres={tripFuelRequiredLitres}
          isTripSetupSelectionReady={isTripSetupSelectionReady}
          tripStatusMessage={tripStatusMessage}
          showTripCountStep={showTripCountStep}
          handleSetUpTrip={handleSetUpTrip}
          tripDurationHours={tripDurationHours}
          maxDriverWorkHours={MAX_DRIVER_WORK_HOURS}
          maxTripsAllowedByDriverHours={maxTripsAllowedByDriverHours}
          recommendedTripsWithRest={recommendedTripsWithRest}
          tripTicketPriceInput={tripTicketPriceInput}
          setTripTicketPriceInput={(value) => dispatch(setTripTicketPriceInput(value))}
          ROAD_TYPE_TRAVEL_HOURS={ROAD_TYPE_TRAVEL_HOURS}
          tripCountInput={tripCountInput}
          setTripCountInput={(value) => dispatch(setTripCountInput(value))}
          tripFuelCost={tripFuelCost}
          setShowTripCountStep={(isOpen) => dispatch(setShowTripCountStep(isOpen))}
          handleConfirmTripSetup={handleConfirmTripSetup}
          handleEditConfiguredTrip={handleEditConfiguredTrip}
          handleDeleteConfiguredTrip={handleDeleteConfiguredTrip}
          editingTripId={editingTripId}
          trips={trips}
        />
      )
    }

    if (activeAction === 'seeTrafficDemand') {
      return (
        <section className="map-panel">
          <div className="panel-card">
            <h2>Traffic Demand</h2>
            <SeeTrafficDemandWindow
              selectedTrafficFromId={selectedTrafficFromId}
              orderedAreas={orderedAreas}
              trafficRows={trafficRows}
              onTrafficFromChange={(trafficId) => dispatch(setSelectedTrafficFromId(trafficId))}
            />
          </div>
        </section>
      )
    }

    if (activeAction === 'getRoutePermit') {
      return (
        <section className="map-panel">
          <div className="panel-card">
            <RoutePermitWindow
              routePermitBlockedWeek={routePermitBlockedWeek}
              currentWeek={currentWeek}
              routePermitStatusMessage={routePermitStatusMessage}
              isApplyingPermit={isApplyingPermit}
              setRoutePermitStatusMessage={(message) => dispatch(setRoutePermitStatusMessage(message))}
              setIsApplyingPermit={(isOpen) => dispatch(setIsApplyingPermit(isOpen))}
              permitFromId={permitFromId}
              permitToId={permitToId}
              setPermitFromId={(fromId) => dispatch(setPermitFromId(fromId))}
              setPermitToId={(toId) => dispatch(setPermitToId(toId))}
              orderedAreas={orderedAreas}
              estimatedPermit={estimatedPermit}
              formatMoney={formatMoney}
              areaById={areaById}
              competitorOperations={competitorOperations}
              handleApplyRoutePermit={handleApplyRoutePermit}
              cash={cash}
              obtainedRoutePermits={obtainedRoutePermits}
            />
          </div>
        </section>
      )
    }

    if (activeAction === 'showCompetitors') {
      return (
        <section className="map-panel">
          <div className="panel-card">
            <ShowCompetitorsWindow
              competitorOperations={competitorOperations}
              selectedCompetitor={selectedCompetitor}
              onSelectCompetitor={(competitorId) => dispatch(setSelectedCompetitorId(competitorId))}
              formatMoney={formatMoney}
            />
          </div>
        </section>
      )
    }

    if (activeAction === 'settings') {
      return (
        <section className="map-panel">
          <div className="panel-card">
            <h2>Settings</h2>
            <p>Choose which currency to display for all money values in the game.</p>

            <label htmlFor="currency-unit" className="panel-input-label">
              Currency Unit
            </label>
            <select
              id="currency-unit"
              className="panel-select"
              value={currencyUnit}
              onChange={(event) => dispatch(setCurrencyUnit(event.target.value))}
            >
              <option value="usd">US Dollar (Base)</option>
              <option value="bdt">Bangladeshi Taka (1 USD = 122 BDT)</option>
              <option value="inr">Indian Rupee (1 USD = 92 INR)</option>
            </select>

            <p>Preview: {formatMoney(100)}</p>
          </div>
        </section>
      )
    }

    return (
      <section className="map-panel">
        <div className="panel-card">
          <h2>{ACTION_LABELS[activeAction] || 'Operations'}</h2>
          <p>This panel is selected. Feature implementation for this action can be added next.</p>
        </div>
      </section>
    )
  }

  const headOfficeName = officeState.officeLevel > 0
    ? areaById.get(Number(officeState.spotId))?.name || 'Selected district'
    : 'Not built'

  if (!profile) {
    return (
      <StartScreen
        onStart={handleStart}
        onLoadSavedGame={handleLoadSavedGame}
        hasSavedGame={hasSavedGame}
        loadError={loadGameError}
      />
    )
  }

  return (
    <div className="game-root">
      <nav className="top-nav">
        <div className="brand-block">
          {profile.logoDataUrl ? (
            <img src={profile.logoDataUrl} alt="Company logo" className="nav-logo" />
          ) : (
            <div className="nav-logo-fallback">{companyInitials}</div>
          )}
          <div>
            <strong>{profile.companyName}</strong>
            <p>Owner: {profile.playerName}</p>
          </div>
        </div>
        <h1>Transport Tycoon</h1>
        <p>
          Day {currentDay} | Week {currentWeek}
        </p>
        <p>Cash: {formatMoney(cash)}</p>
        <div className="top-nav-stats">
          <span>Office: {headOfficeName}</span>
          <span>Holding: {vehicles.length} / {totalVehicleHoldingCapacity}</span>
          <span>Fuel: {totalFuelInStock.toFixed(1)} L</span>
          <span>Permits: {obtainedRoutePermits.length}</span>
        </div>
        <button type="button" className="primary-btn" onClick={handleEndDay}>
          End Day
        </button>
        <button type="button" className="secondary-btn" onClick={handleSaveGame}>
          Save Game
        </button>
      </nav>

      <div className="game-body">
        <VehicleSidebar
          vehicles={vehicles}
          activeAction={activeAction}
          actionAvailability={actionAvailability}
          onAction={handleSidebarAction}
        />
        {renderActivePanel()}
      </div>

      <VehicleLogoPlacementModal
        isOpen={isLogoPlacementOpen}
        vehicle={pendingVehiclePurchase}
        logoDataUrl={profile.logoDataUrl}
        onClose={handleCloseLogoPlacement}
        onConfirm={handleConfirmLogoPlacement}
      />

      <EndDayReportModal
        isOpen={isEndDayReportOpen}
        dailyTripReport={dailyTripReport}
        formatMoney={formatMoney}
        onClose={() => setIsEndDayReportOpen(false)}
      />
    </div>
  )
}

export default App
