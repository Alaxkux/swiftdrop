// File: client/vite.config.js
// Settings for Vite, the tool that runs and builds the React app.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // react() lets Vite understand React; tailwindcss() turns our class names into real CSS
  plugins: [react(), tailwindcss()]
});