import { createSlice } from "@reduxjs/toolkit";

const claimsSlice = createSlice({
  name: "claims",
  initialState: {
    draftIncidentDesc: "",
    draftAmount: null,
    draftDocumentKeys: [],
    submitStatus: "idle" // idle | submitting | submitted | error
  },
  reducers: {
    incidentDescChanged(state, action) {
      state.draftIncidentDesc = action.payload;
    },
    amountChanged(state, action) {
      state.draftAmount = action.payload;
    },
    documentAdded(state, action) {
      state.draftDocumentKeys.push(action.payload);
    },
    submitStarted(state) {
      state.submitStatus = "submitting";
    },
    submitSucceeded(state) {
      state.submitStatus = "submitted";
    },
    submitFailed(state) {
      state.submitStatus = "error";
    }
  }
});

export const {
  incidentDescChanged,
  amountChanged,
  documentAdded,
  submitStarted,
  submitSucceeded,
  submitFailed
} = claimsSlice.actions;
export default claimsSlice.reducer;
