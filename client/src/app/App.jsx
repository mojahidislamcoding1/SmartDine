import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/auth/ProtectedRoute.jsx';
import { AppLayout } from '../components/layout/AppLayout.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ROLES } from '../features/auth/roles.js';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { RestaurantSettingsPage } from '../pages/RestaurantSettingsPage.jsx';
import { RoleWorkspacePage } from '../pages/RoleWorkspacePage.jsx';
import { StaffManagementPage } from '../pages/StaffManagementPage.jsx';
import { SystemStatusPage } from '../pages/SystemStatusPage.jsx';
import { UnauthorizedPage } from '../pages/UnauthorizedPage.jsx';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SystemStatusPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />

              <Route element={<ProtectedRoute allowedRoles={[ROLES.OWNER, ROLES.ADMIN]} />}>
                <Route path="/staff" element={<StaffManagementPage />} />
                <Route path="/settings/restaurant" element={<RestaurantSettingsPage />} />
              </Route>

              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.OWNER, ROLES.ADMIN, ROLES.KITCHEN_STAFF]}
                  />
                }
              >
                <Route
                  path="/kitchen"
                  element={
                    <RoleWorkspacePage
                      title="Kitchen Display Workspace"
                      phaseHint="Real-time Socket.IO Kitchen Display System (KDS) will be implemented in Phase 6."
                    />
                  }
                />
              </Route>

              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.OWNER, ROLES.ADMIN, ROLES.WAITER]} />
                }
              >
                <Route
                  path="/waiter"
                  element={
                    <RoleWorkspacePage
                      title="Waiter Service Workspace"
                      phaseHint="Real-time waiter calls and table service tools will be implemented in Phase 7."
                    />
                  }
                />
              </Route>

              <Route
                element={
                  <ProtectedRoute allowedRoles={[ROLES.OWNER, ROLES.ADMIN, ROLES.CASHIER]} />
                }
              >
                <Route
                  path="/cashier"
                  element={
                    <RoleWorkspacePage
                      title="Cashier & Billing Workspace"
                      phaseHint="Cash billing, receipts, and table settlement will be implemented in Phase 8."
                    />
                  }
                />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
