import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  selectedTripPermitId: '',
  selectedTripVehicleId: '',
  selectedTripDriverName: '',
  selectedTripHelperName: '',
  tripTicketPriceInput: '5',
  tripCountInput: '1',
  showTripCountStep: false,
  trips: [],
  tripStatusMessage: '',
  editingTripId: '',
}

const tripSetupSlice = createSlice({
  name: 'tripSetup',
  initialState,
  reducers: {
    resetTripSetupState() {
      return initialState
    },
    hydrateTripSetupState(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
      }
    },
    setSelectedTripPermitId(state, action) {
      state.selectedTripPermitId = action.payload
    },
    setSelectedTripVehicleId(state, action) {
      state.selectedTripVehicleId = action.payload
    },
    setSelectedTripDriverName(state, action) {
      state.selectedTripDriverName = action.payload
    },
    setSelectedTripHelperName(state, action) {
      state.selectedTripHelperName = action.payload
    },
    setTripTicketPriceInput(state, action) {
      state.tripTicketPriceInput = action.payload
    },
    setTripCountInput(state, action) {
      state.tripCountInput = action.payload
    },
    setShowTripCountStep(state, action) {
      state.showTripCountStep = Boolean(action.payload)
    },
    setTripStatusMessage(state, action) {
      state.tripStatusMessage = action.payload
    },
    addConfiguredTrip(state, action) {
      state.trips.unshift(action.payload)
    },
    updateConfiguredTrip(state, action) {
      const { id, trip } = action.payload || {}
      const index = state.trips.findIndex((item) => item.id === id)
      if (index === -1 || !trip) return
      state.trips[index] = {
        ...state.trips[index],
        ...trip,
        id,
      }
    },
    removeConfiguredTrip(state, action) {
      const tripId = action.payload
      state.trips = state.trips.filter((trip) => trip.id !== tripId)
      if (state.editingTripId === tripId) {
        state.editingTripId = ''
      }
    },
    setEditingTripId(state, action) {
      state.editingTripId = action.payload || ''
    },
  },
})

export const {
  addConfiguredTrip,
  updateConfiguredTrip,
  removeConfiguredTrip,
  setEditingTripId,
  resetTripSetupState,
  hydrateTripSetupState,
  setSelectedTripPermitId,
  setSelectedTripVehicleId,
  setSelectedTripDriverName,
  setSelectedTripHelperName,
  setTripTicketPriceInput,
  setTripCountInput,
  setShowTripCountStep,
  setTripStatusMessage,
} = tripSetupSlice.actions

export default tripSetupSlice.reducer