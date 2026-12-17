// File: client/src/context/authContext.js
// The empty "box" that will hold who is logged in. AuthProvider fills it.

import { createContext } from "react";

export const AuthContext = createContext(null);