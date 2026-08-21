import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AppLayout from "./components/layouts/AppLayout";
import HomePage from "./components/pages/Homepage";
import LoginPage from "./components/pages/Loginpage";
import RegisterPage from "./components/pages/Registerpage";
import DashboardPage from "./components/pages/Dashboardpage";
import PropertiesPage from "./components/pages/Propertiespage";
import PropertyDetailPage from "./components/pages/Propertydetailpage";
import UnitsPage from "./components/pages/Unitspage";
import TenantsPage from "./components/pages/Tenantspage";
import TenantDetailPage from "./components/pages/Tenantdetailpage";
import PaymentsPage from "./components/pages/Paymentspage";
import MaintenancePage from "./components/pages/Maintenancepage";
import ReportsPage from "./components/pages/Reportspage";
import SettingsPage from "./components/pages/Settingspage";
import FinancialControllerPage from "./components/pages/FinancialControllerpage";
import LeaseAgreementsPage from "./components/pages/LeaseAgreementspage";
import InvestorTransparencyPage from "./components/pages/InvestorTransparencypage";
import InvestorVerifyPage from "./components/pages/InvestorVerifypage";

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function RoleRoute({ children, roles }) {
  const { user } = useAuth();

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: "10px", fontSize: "13px" },
            }}
          />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify/:snapshotId" element={<InvestorVerifyPage />} />

            {/* Protected routes */}
            <Route
              element={
                <PrivateRoute>
                  <AppLayout />
                </PrivateRoute>
              }
            >
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="properties" element={<RoleRoute roles={["admin", "property_manager", "property_owner"]}><PropertiesPage /></RoleRoute>} />
              <Route path="properties/:id" element={<RoleRoute roles={["admin", "property_manager", "property_owner"]}><PropertyDetailPage /></RoleRoute>} />
              <Route path="units" element={<RoleRoute roles={["admin", "property_manager", "property_owner"]}><UnitsPage /></RoleRoute>} />
              <Route path="tenants" element={<RoleRoute roles={["admin", "property_manager"]}><TenantsPage /></RoleRoute>} />
              <Route path="tenants/:id" element={<RoleRoute roles={["admin", "property_manager"]}><TenantDetailPage /></RoleRoute>} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="agreements" element={<LeaseAgreementsPage />} />
              <Route path="financial-controller" element={<RoleRoute roles={["admin", "property_manager", "property_owner"]}><FinancialControllerPage /></RoleRoute>} />
              <Route path="investor-transparency" element={<RoleRoute roles={["admin", "property_manager", "property_owner"]}><InvestorTransparencyPage /></RoleRoute>} />
              <Route path="maintenance" element={<RoleRoute roles={["admin", "property_manager", "tenant"]}><MaintenancePage /></RoleRoute>} />
              <Route
                path="reports"
                element={
                  <PrivateRoute roles={["admin", "property_manager", "property_owner"]}>
                    <ReportsPage />
                  </PrivateRoute>
                }
              />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
