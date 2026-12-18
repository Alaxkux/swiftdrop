// File: client/src/App.jsx
// The map of the app: which address shows which page, and who may see it.

import { Routes, Route } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PortalLayout from "./components/PortalLayout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import PortalHome from "./pages/PortalHome.jsx";
import RootRedirect from "./pages/RootRedirect.jsx";
import NotFound from "./pages/NotFound.jsx";
import PublicTracking from "./pages/PublicTracking.jsx";
import DeliveriesList from "./pages/customer/DeliveriesList.jsx";
import CreateDelivery from "./pages/customer/CreateDelivery.jsx";
import DeliveryDetail from "./pages/customer/DeliveryDetail.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/track" element={<PublicTracking />} />
      <Route path="/track/:trackingNumber" element={<PublicTracking />} />

      {/* Customer portal: first the role check, then the shared layout, then the page */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
        <Route element={<PortalLayout />}>
          <Route path="/customer" element={<DeliveriesList />} />
          <Route path="/customer/new" element={<CreateDelivery />} />
          <Route path="/customer/deliveries/:id" element={<DeliveryDetail />} />
        </Route>
      </Route>

      {/* The other portals are still placeholders */}
      <Route element={<ProtectedRoute allowedRoles={["RIDER"]} />}>
        <Route element={<PortalLayout />}>
          <Route
            path="/rider"
            element={<PortalHome title="Rider portal" description="Your offers and active deliveries will live here." />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["BUSINESS"]} />}>
        <Route element={<PortalLayout />}>
          <Route
            path="/business"
            element={<PortalHome title="Business portal" description="Your shipments will live here." />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route element={<PortalLayout />}>
          <Route
            path="/admin"
            element={<PortalHome title="Admin portal" description="Operations will live here." />}
          />
        </Route>
      </Route>

      {/* Anything else */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}