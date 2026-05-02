import { Navigate, Route, Routes } from "react-router-dom";

import AppShell from "./components/AppShell";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import ShopDetailsPage from "./pages/ShopDetailsPage";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import ShopkeeperDashboardPage from "./pages/ShopkeeperDashboardPage";
import ShopkeeperProductsPage from "./pages/ShopkeeperProductsPage";
import ShopkeeperOrdersPage from "./pages/ShopkeeperOrdersPage";
import ShopkeeperShopProfilePage from "./pages/ShopkeeperShopProfilePage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AdminPanelPage from "./pages/AdminPanelPage";
import RoleRouter from "./components/RoleRouter";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AppShell />}>
        {/* Role-aware home redirect */}
        <Route path="/" element={<RoleRouter />} />

        {/* Consumer routes */}
        <Route path="/home" element={<HomePage />} />
        <Route path="/shops/:shopId" element={<ShopDetailsPage />} />
        <Route
          path="/cart"
          element={
            <ProtectedRoute roles={["consumer"]}>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute roles={["consumer", "shopkeeper"]}>
              <OrdersPage />
            </ProtectedRoute>
          }
        />

        {/* Shopkeeper routes */}
        <Route
          path="/shopkeeper"
          element={
            <ProtectedRoute roles={["shopkeeper"]}>
              <ShopkeeperDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/shop"
          element={
            <ProtectedRoute roles={["shopkeeper"]}>
              <ShopkeeperShopProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/products"
          element={
            <ProtectedRoute roles={["shopkeeper"]}>
              <ShopkeeperProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/orders"
          element={
            <ProtectedRoute roles={["shopkeeper"]}>
              <ShopkeeperOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/analytics"
          element={
            <ProtectedRoute roles={["shopkeeper"]}>
              <AnalyticsPage mode="shop" />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminPanelPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AnalyticsPage mode="admin" />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
