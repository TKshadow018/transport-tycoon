import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  cash: 0,
  currentDay: 1,
  currentWeek: 1,
  activeAction: 'setUpTrip',
  currencyUnit: 'usd',
  isOfficeTabUnlocked: false,
}

const gameSessionSlice = createSlice({
  name: 'gameSession',
  initialState,
  reducers: {
    initializeGameSession(state, action) {
      const startingCash = Number(action.payload?.startingCash)

      state.cash = Number.isFinite(startingCash) ? startingCash : initialState.cash
      state.currentDay = initialState.currentDay
      state.currentWeek = initialState.currentWeek
      state.activeAction = initialState.activeAction
      state.currencyUnit = initialState.currencyUnit
      state.isOfficeTabUnlocked = initialState.isOfficeTabUnlocked
    },
    hydrateGameSessionState(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
      }
    },
    adjustCash(state, action) {
      const delta = Number(action.payload)
      if (!Number.isFinite(delta)) {
        return
      }

      state.cash = Math.round((state.cash + delta) * 100) / 100
    },
    setCurrentDayAndWeek(state, action) {
      const nextDay = Number(action.payload?.currentDay)
      const nextWeek = Number(action.payload?.currentWeek)

      if (Number.isFinite(nextDay)) {
        state.currentDay = nextDay
      }
      if (Number.isFinite(nextWeek)) {
        state.currentWeek = nextWeek
      }
    },
    setActiveAction(state, action) {
      state.activeAction = action.payload
    },
    setCurrencyUnit(state, action) {
      state.currencyUnit = action.payload
    },
    setOfficeTabUnlocked(state, action) {
      state.isOfficeTabUnlocked = Boolean(action.payload)
    },
  },
})

export const {
  initializeGameSession,
  hydrateGameSessionState,
  adjustCash,
  setCurrentDayAndWeek,
  setActiveAction,
  setCurrencyUnit,
  setOfficeTabUnlocked,
} = gameSessionSlice.actions

export default gameSessionSlice.reducer