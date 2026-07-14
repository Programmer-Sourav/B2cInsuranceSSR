"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";

/**
 * Redux only exists on the client (it manages client-interactive state, not
 * server data), so this wrapper is explicitly a client component and is
 * mounted once in the root layout around the parts of the tree that need it.
 */
export default function StoreProvider({ children }) {
  const storeRef = useRef();
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }
  return <Provider store={storeRef.current}>{children}</Provider>;
}
