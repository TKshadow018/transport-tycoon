import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  manageOfficeView: 'addDriver',
  selectedTrafficFromId: '',
  selectedCompetitorId: '',
}

const officeWindowSlice = createSlice({
  name: 'officeWindow',
  initialState,
  reducers: {
    hydrateOfficeWindowState(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
      }
    },
    setManageOfficeView(state, action) {
      state.manageOfficeView = action.payload
    },
    setSelectedTrafficFromId(state, action) {
      state.selectedTrafficFromId = action.payload
    },
    setSelectedCompetitorId(state, action) {
      state.selectedCompetitorId = action.payload
    },
    resetOfficeWindowState() {
      return initialState
    },
  },
})

export const {
  hydrateOfficeWindowState,
  setManageOfficeView,
  setSelectedTrafficFromId,
  setSelectedCompetitorId,
  resetOfficeWindowState,
} = officeWindowSlice.actions

export default officeWindowSlice.reducer
