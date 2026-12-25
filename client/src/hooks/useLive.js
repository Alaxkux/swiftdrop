// File: client/src/hooks/useLive.js
// The shortcut to the live connection's status:  const { connected, subscribe } = useLive();

import { useContext } from "react";
import { LiveContext } from "../context/liveContext.js";

export function useLive() {
  return useContext(LiveContext);
}