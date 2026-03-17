import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  selectedPromotionScope: 'district',
  selectedPromotionDistrictId: '',
  promotionReach: 0,
  promotionSpendTotal: 0,
  promotionStatusMessage: '',
  financeDailyHistory: [
    {
      day: 1,
      income: 0,
      cost: 0,
      net: 0,
    },
  ],
}

const promotionFinanceSlice = createSlice({
  name: 'promotionFinance',
  initialState,
  reducers: {
    resetPromotionFinanceState() {
      return initialState
    },
    hydratePromotionFinanceState(state, action) {
      const payload = action.payload || {}
      return {
        ...initialState,
        ...payload,
        financeDailyHistory:
          Array.isArray(payload.financeDailyHistory) && payload.financeDailyHistory.length > 0
            ? payload.financeDailyHistory
            : initialState.financeDailyHistory,
      }
    },
    setSelectedPromotionScope(state, action) {
      state.selectedPromotionScope = action.payload
      if (action.payload !== 'district') {
        state.selectedPromotionDistrictId = ''
      }
    },
    setSelectedPromotionDistrictId(state, action) {
      state.selectedPromotionDistrictId = action.payload
    },
    setPromotionStatusMessage(state, action) {
      state.promotionStatusMessage = action.payload
    },
    applyPromotionResult(state, action) {
      const reachBoost = Number(action.payload?.reachBoost) || 0
      const spend = Number(action.payload?.spend) || 0
      state.promotionReach += reachBoost
      state.promotionSpendTotal = Math.round((state.promotionSpendTotal + spend) * 100) / 100
    },
    upsertFinanceDailySnapshot(state, action) {
      const snapshot = action.payload
      const prev = state.financeDailyHistory

      if (prev.length > 0 && prev[prev.length - 1].day === snapshot.day) {
        state.financeDailyHistory = [...prev.slice(0, -1), snapshot]
        return
      }

      state.financeDailyHistory = [...prev, snapshot].slice(-60)
    },
  },
})

export const {
  resetPromotionFinanceState,
  hydratePromotionFinanceState,
  setSelectedPromotionScope,
  setSelectedPromotionDistrictId,
  setPromotionStatusMessage,
  applyPromotionResult,
  upsertFinanceDailySnapshot,
} = promotionFinanceSlice.actions

export default promotionFinanceSlice.reducer