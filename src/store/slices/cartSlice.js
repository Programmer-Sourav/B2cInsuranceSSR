import { createSlice } from "@reduxjs/toolkit";

/**
 * Holds the in-progress purchase draft across the multi-step checkout flow
 * (FR-3.2). This is the one place client-side "cart" state lives, kept
 * deliberately separate from server-fetched product data.
 */

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    selectedPlanId: null,
    proposer: null,
    nominee: null,
    uploadedDocumentKeys: [],
    quotedPremium: null
  },
  reducers: {
    planSelected(state, action) {
      state.selectedPlanId = action.payload.planId;
      state.quotedPremium = action.payload.premium;
    },
    proposerDetailsSaved(state, action) {
      state.proposer = action.payload;
    },
    nomineeDetailsSaved(state, action) {
      state.nominee = action.payload;
    },
    documentUploaded(state, action) {
      state.uploadedDocumentKeys.push(action.payload.key);
    },
    draftCleared() {
      return cartSlice.getInitialState();
    }
  }
});

export const {
  planSelected,
  proposerDetailsSaved,
  nomineeDetailsSaved,
  documentUploaded,
  draftCleared
} = cartSlice.actions;
export default cartSlice.reducer;
