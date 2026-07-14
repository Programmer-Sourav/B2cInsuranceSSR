import { createSlice } from "@reduxjs/toolkit";

/**
 * Auth SLICE holds only UI-relevant auth state (is the user logged in, is a
 * login request in flight). The actual JWT never lives here — it's an
 * httpOnly cookie the client can't and shouldn't read.
 */

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuthenticated: false,
    userEmail: null,
    status: "idle" // idle | loading | error
  },
  reducers: {
    loginStarted(state) {
      state.status = "loading";
    },
    loginSucceeded(state, action) {
      state.status = "idle";
      state.isAuthenticated = true;
      state.userEmail = action.payload.email;
    },
    loginFailed(state) {
      state.status = "error";
      state.isAuthenticated = false;
    },
    loggedOut(state) {
      state.isAuthenticated = false;
      state.userEmail = null;
    }
  }
});

export const { loginStarted, loginSucceeded, loginFailed, loggedOut } = authSlice.actions;
export default authSlice.reducer;
