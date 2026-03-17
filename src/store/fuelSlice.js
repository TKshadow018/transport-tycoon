import { createSlice } from '@reduxjs/toolkit'

const INITIAL_FUEL_PRICE_PER_LITRE = {
  diesel: 1.28,
  patrol: 1.14,
  octen: 1.36,
  cng: 0.92,
  hybrid: 1.08,
  magicfuel: 1.9,
}

const initialState = {
  fuelPrices: { ...INITIAL_FUEL_PRICE_PER_LITRE },
  fuelInventory: {
    diesel: 0,
    patrol: 0,
    octen: 0,
    cng: 0,
    hybrid: 0,
    magicfuel: 0,
  },
  selectedFuelType: 'diesel',
  buyFuelMode: 'litre',
  fuelLitreInput: '100',
  fuelPriceInput: '100',
  sellFuelMode: 'litre',
  sellFuelLitreInput: '20',
  sellFuelPriceInput: '20',
  fuelStatusMessage: '',
  fuelMarketHistory: [
    {
      day: 1,
      prices: { ...INITIAL_FUEL_PRICE_PER_LITRE },
      totalStock: 0,
    },
  ],
}

const fuelSlice = createSlice({
  name: 'fuel',
  initialState,
  reducers: {
    resetFuelState() {
      return initialState
    },
    hydrateFuelState(state, action) {
      const payload = action.payload || {}
      return {
        ...initialState,
        ...payload,
        fuelPrices: {
          ...initialState.fuelPrices,
          ...(payload.fuelPrices || {}),
        },
        fuelInventory: {
          ...initialState.fuelInventory,
          ...(payload.fuelInventory || {}),
        },
        fuelMarketHistory:
          Array.isArray(payload.fuelMarketHistory) && payload.fuelMarketHistory.length > 0
            ? payload.fuelMarketHistory
            : initialState.fuelMarketHistory,
      }
    },
    setFuelPrices(state, action) {
      state.fuelPrices = action.payload
    },
    setFuelInventory(state, action) {
      state.fuelInventory = action.payload
    },
    setSelectedFuelType(state, action) {
      state.selectedFuelType = action.payload
    },
    setBuyFuelMode(state, action) {
      state.buyFuelMode = action.payload
    },
    setFuelLitreInput(state, action) {
      state.fuelLitreInput = action.payload
    },
    setFuelPriceInput(state, action) {
      state.fuelPriceInput = action.payload
    },
    setSellFuelMode(state, action) {
      state.sellFuelMode = action.payload
    },
    setSellFuelLitreInput(state, action) {
      state.sellFuelLitreInput = action.payload
    },
    setSellFuelPriceInput(state, action) {
      state.sellFuelPriceInput = action.payload
    },
    setFuelStatusMessage(state, action) {
      state.fuelStatusMessage = action.payload
    },
    upsertFuelMarketSnapshot(state, action) {
      const snapshot = action.payload
      const history = state.fuelMarketHistory

      if (history.length === 0) {
        state.fuelMarketHistory = [snapshot]
        return
      }

      const last = history[history.length - 1]
      if (last.day === snapshot.day) {
        state.fuelMarketHistory = [...history.slice(0, -1), snapshot]
        return
      }

      state.fuelMarketHistory = [...history, snapshot].slice(-30)
    },
  },
})

export const {
  resetFuelState,
  hydrateFuelState,
  setFuelPrices,
  setFuelInventory,
  setSelectedFuelType,
  setBuyFuelMode,
  setFuelLitreInput,
  setFuelPriceInput,
  setSellFuelMode,
  setSellFuelLitreInput,
  setSellFuelPriceInput,
  setFuelStatusMessage,
  upsertFuelMarketSnapshot,
} = fuelSlice.actions

export default fuelSlice.reducer