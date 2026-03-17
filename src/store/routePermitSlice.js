import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  obtainedRoutePermits: [],
  isApplyingPermit: false,
  permitFromId: '',
  permitToId: '',
  routePermitBlockedWeek: null,
  routePermitStatusMessage: '',
}

const routePermitSlice = createSlice({
  name: 'routePermit',
  initialState,
  reducers: {
    resetRoutePermitState() {
      return initialState
    },
    hydrateRoutePermitState(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
      }
    },
    setIsApplyingPermit(state, action) {
      state.isApplyingPermit = Boolean(action.payload)
    },
    setPermitFromId(state, action) {
      state.permitFromId = action.payload
    },
    setPermitToId(state, action) {
      state.permitToId = action.payload
    },
    setRoutePermitBlockedWeek(state, action) {
      state.routePermitBlockedWeek = action.payload
    },
    setRoutePermitStatusMessage(state, action) {
      state.routePermitStatusMessage = action.payload
    },
    addObtainedRoutePermit(state, action) {
      state.obtainedRoutePermits.unshift(action.payload)
    },
  },
})

export const {
  addObtainedRoutePermit,
  resetRoutePermitState,
  hydrateRoutePermitState,
  setIsApplyingPermit,
  setPermitFromId,
  setPermitToId,
  setRoutePermitBlockedWeek,
  setRoutePermitStatusMessage,
} = routePermitSlice.actions

export default routePermitSlice.reducer