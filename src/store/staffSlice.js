import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  hiredDrivers: [],
  hiredHelpers: [],
  hiredOfficeClerks: [],
  hiringStatusMessage: '',
}

const staffSlice = createSlice({
  name: 'staff',
  initialState,
  reducers: {
    resetStaffState() {
      return initialState
    },
    hydrateStaffState(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
      }
    },
    addHiredDriver(state, action) {
      state.hiredDrivers.push(action.payload)
    },
    addHiredHelper(state, action) {
      state.hiredHelpers.push(action.payload)
    },
    addHiredOfficeClerk(state, action) {
      state.hiredOfficeClerks.push(action.payload)
    },
    setHiringStatusMessage(state, action) {
      state.hiringStatusMessage = action.payload
    },
  },
})

export const {
  resetStaffState,
  hydrateStaffState,
  addHiredDriver,
  addHiredHelper,
  addHiredOfficeClerk,
  setHiringStatusMessage,
} = staffSlice.actions

export default staffSlice.reducer