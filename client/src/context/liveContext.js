// File: client/src/context/liveContext.js
// The box that holds the live connection's status. The default works even without a provider,
// so a page never crashes just because live updates aren't available.

import { createContext } from "react";

export const LiveContext = createContext({
  connected: false,
  subscribe: () => () => {}
});