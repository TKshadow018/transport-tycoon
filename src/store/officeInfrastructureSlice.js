import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  parkingFacilities: [],
  selectedParkingAreaId: '',
  selectedParkingSizeTierId: 'small',
  parkingStatusMessage: '',
  officeState: {
    spotId: '',
    officeLevel: 0,
    depotLevel: 0,
    oilFacilityLevel: 0,
  },
  officeStatusMessage: '',
}

const officeInfrastructureSlice = createSlice({
  name: 'officeInfrastructure',
  initialState,
  reducers: {
    resetOfficeInfrastructureState() {
      return initialState
    },
    hydrateOfficeInfrastructureState(state, action) {
      const payload = action.payload || {}
      return {
        ...initialState,
        ...payload,
        officeState: {
          ...initialState.officeState,
          ...(payload.officeState || {}),
        },
      }
    },
    setOfficeStateData(state, action) {
      state.officeState = action.payload
    },
    setOfficeStatusMessage(state, action) {
      state.officeStatusMessage = action.payload
    },
    setParkingFacilities(state, action) {
      state.parkingFacilities = action.payload
    },
    setSelectedParkingAreaId(state, action) {
      state.selectedParkingAreaId = action.payload
    },
    setSelectedParkingSizeTierId(state, action) {
      state.selectedParkingSizeTierId = action.payload
    },
    setParkingStatusMessage(state, action) {
      state.parkingStatusMessage = action.payload
    },
  },
})

export const {
  resetOfficeInfrastructureState,
  hydrateOfficeInfrastructureState,
  setOfficeStateData,
  setOfficeStatusMessage,
  setParkingFacilities,
  setSelectedParkingAreaId,
  setSelectedParkingSizeTierId,
  setParkingStatusMessage,
} = officeInfrastructureSlice.actions

export default officeInfrastructureSlice.reducer