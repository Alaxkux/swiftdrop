// File: client/src/main.jsx
// The entry point: starts React and wraps the app in the router and the auth provider.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* BrowserRouter lets the app use real URLs like /login and /customer */}
    <BrowserRouter>
      {/* AuthProvider holds "who is logged in" for every page */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);