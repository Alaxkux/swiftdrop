// File: client/src/App.jsx
// The map of the app: which address shows which page, and who may see it.
// Every page sits inside ONE shared frame (AppShell), through PublicLayout or PortalLayout.

import { Routes, Route } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PortalLayout from "./components/PortalLayout.jsx";
import PublicLayout from "./components/PublicLayout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import RootRedirect from "./pages/RootRedirect.jsx";
import NotFound from "./pages/NotFound.jsx";
import PublicTracking from "./pages/PublicTracking.jsx";
import DeliveriesList from "./pages/deliveries/DeliveriesList.jsx";
import CreateDelivery from "./pages/deliveries/CreateDelivery.jsx";
import DeliveryDetail from "./pages/deliveries/DeliveryDetail.jsx";
import RiderDashboard from "./pages/rider/RiderDashboard.jsx";
import RiderProfile from "./pages/rider/RiderProfile.jsx";
import AdminDeliveries from "./pages/admin/AdminDeliveries.jsx";
import AdminDeliveryDetail from "./pages/admin/AdminDeliveryDetail.jsx";
import PaymentReturn from "./pages/PaymentReturn.jsx";

export default function App() {
  return (
    <Routes>
      {/* "/" has no page of its own: it sends people where they belong */}
      <Route path="/" element={<RootRedirect />} />

      {/* Pages anyone can open, in the logged-out frame */}
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/track" element={<PublicTracking />} />
        <Route path="/track/:trackingNumber" element={<PublicTracking />} />
        {/* Anything else */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Customer portal: first the role check, then the shared frame, then the page */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
        <Route element={<PortalLayout />}>
          <Route path="/customer" element={<DeliveriesList />} />
          <Route path="/customer/new" element={<CreateDelivery />} />
          <Route path="/customer/deliveries/:id" element={<DeliveryDetail />} />
        </Route>
      </Route>

      {/* Business portal: the same delivery pages (the server allows businesses to use the same endpoints) */}
      <Route element={<ProtectedRoute allowedRoles={["BUSINESS"]} />}>
        <Route element={<PortalLayout />}>
          <Route path="/business" element={<DeliveriesList />} />
          <Route path="/business/new" element={<CreateDelivery />} />
          <Route path="/business/deliveries/:id" element={<DeliveryDetail />} />
        </Route>
      </Route>

      {/* Payment return: customers and businesses land here after paying on Paystack */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER", "BUSINESS"]} />}>
        <Route element={<PortalLayout />}>
          <Route path="/pay/return" element={<PaymentReturn />} />
        </Route>
      </Route>

      {/* Rider portal */}
      <Route element={<ProtectedRoute allowedRoles={["RIDER"]} />}>
        <Route element={<PortalLayout />}>
          <Route path="/rider" element={<RiderDashboard />} />
          <Route path="/rider/profile" element={<RiderProfile />} />
        </Route>
      </Route>

      {/* Admin portal */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route element={<PortalLayout />}>
          <Route path="/admin" element={<AdminDeliveries />} />
          <Route path="/admin/deliveries/:id" element={<AdminDeliveryDetail />} />
        </Route>
      </Route>
    </Routes>
  );
}