import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  pendingVehiclePurchase: null,
  isLogoPlacementOpen: false,
  typeLogoPlacements: {},
  vehiclePurchaseStatusMessage: '',
}

const vehiclePurchaseSlice = createSlice({
  name: 'vehiclePurchase',
  initialState,
  reducers: {
    resetVehiclePurchaseState() {
      return initialState
    },
    hydrateVehiclePurchaseState(state, action) {
      const payload = action.payload || {}
      return {
        ...initialState,
        ...payload,
        typeLogoPlacements: {
          ...initialState.typeLogoPlacements,
          ...(payload.typeLogoPlacements || {}),
        },
      }
    },
    setPendingVehiclePurchase(state, action) {
      state.pendingVehiclePurchase = action.payload
    },
    setIsLogoPlacementOpen(state, action) {
      state.isLogoPlacementOpen = Boolean(action.payload)
    },
    setTypeLogoPlacement(state, action) {
      const { vehicleType, placement } = action.payload || {}
      if (!vehicleType) return
      state.typeLogoPlacements[vehicleType] = placement
    },
    setVehiclePurchaseStatusMessage(state, action) {
      state.vehiclePurchaseStatusMessage = action.payload
    },
    clearLogoPlacementFlow(state) {
      state.pendingVehiclePurchase = null
      state.isLogoPlacementOpen = false
    },
  },
})

export const {
  resetVehiclePurchaseState,
  hydrateVehiclePurchaseState,
  setPendingVehiclePurchase,
  setIsLogoPlacementOpen,
  setTypeLogoPlacement,
  setVehiclePurchaseStatusMessage,
  clearLogoPlacementFlow,
} = vehiclePurchaseSlice.actions

export default vehiclePurchaseSlice.reducer