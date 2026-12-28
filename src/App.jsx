
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";

import { useAuth } from "./hooks/useAuth";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";

import OfficeTest from "./pages/OfficeTest";
import CategoryTest from "./pages/CategoryTest";

// Settings Pages
import Offices from "./pages/Settings/Offices";
import Categories from "./pages/Settings/Categories";
import Signatories from "./pages/Settings/Signatories";

// Layout and Authentication
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";

// Login Route
function LoginRoute() {
  const { session, profile, loading, profileLoading } = useAuth();

  if (loading || (session && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-600">
          Loading LOWER KATIPUNAN - PEIMS...
        </p>
      </div>
    );
  }

  if (session && profile) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Login />;
}

// Protected Application Layout
function ProtectedLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* DEFAULT ROUTE */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={<LoginRoute />}
        />

        {/* PROTECTED PAGES */}
        <Route element={<ProtectedRoute />}>
          <Route element={<ProtectedLayout />}>

            {/* MAIN MENU */}
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/inventory"
              element={<Inventory />}
            />

            <Route
              path="/reports"
              element={<Reports />}
            />

            {/* TEST PAGES */}
            <Route
              path="/office-test"
              element={<OfficeTest />}
            />

            <Route
              path="/category-test"
              element={<CategoryTest />}
            />

            {/* MANAGEMENT */}
            <Route
              path="/settings/offices"
              element={<Offices />}
            />

            <Route
              path="/settings/categories"
              element={<Categories />}
            />

            <Route
              path="/settings/signatories"
              element={<Signatories />}
            />

          </Route>
        </Route>

        {/* UNKNOWN ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
