import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  busStops: [],
  selectedBusStopNodeId: '',
  busStopStatusMessage: '',
}

const busStopSlice = createSlice({
  name: 'busStop',
  initialState,
  reducers: {
    resetBusStopState() {
      return initialState
    },
    hydrateBusStopState(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
      }
    },
    setSelectedBusStopNodeId(state, action) {
      state.selectedBusStopNodeId = action.payload
    },
    setBusStopStatusMessage(state, action) {
      state.busStopStatusMessage = action.payload
    },
    addBusStop(state, action) {
      state.busStops.unshift(action.payload)
    },
  },
})

export const {
  resetBusStopState,
  hydrateBusStopState,
  setSelectedBusStopNodeId,
  setBusStopStatusMessage,
  addBusStop,
} = busStopSlice.actions

export default busStopSlice.reducer