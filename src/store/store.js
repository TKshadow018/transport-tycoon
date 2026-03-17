import { configureStore } from '@reduxjs/toolkit'
import busStopReducer from './busStopSlice.js'
import fuelReducer from './fuelSlice.js'
import gameSessionReducer from './gameSessionSlice.js'
import officeInfrastructureReducer from './officeInfrastructureSlice.js'
import officeWindowReducer from './officeWindowSlice.js'
import promotionFinanceReducer from './promotionFinanceSlice.js'
import routePermitReducer from './routePermitSlice.js'
import staffReducer from './staffSlice.js'
import tripSetupReducer from './tripSetupSlice.js'
import vehiclePurchaseReducer from './vehiclePurchaseSlice.js'

export const store = configureStore({
  reducer: {
    busStop: busStopReducer,
    fuel: fuelReducer,
    gameSession: gameSessionReducer,
    officeInfrastructure: officeInfrastructureReducer,
    officeWindow: officeWindowReducer,
    promotionFinance: promotionFinanceReducer,
    routePermit: routePermitReducer,
    staff: staffReducer,
    tripSetup: tripSetupReducer,
    vehiclePurchase: vehiclePurchaseReducer,
  },
})
