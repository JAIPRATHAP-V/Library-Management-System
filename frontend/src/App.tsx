import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Admin & Staff Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { LibrarianDashboard } from './pages/librarian/LibrarianDashboard';
import { BookManagement } from './pages/admin/BookManagement';
import { InventoryManagement } from './pages/admin/InventoryManagement';
import { CategoriesPage } from './pages/admin/CategoriesPage';
import { AuthorsPublishersPage } from './pages/admin/AuthorsPublishersPage';
import { MemberManagement } from './pages/admin/MemberManagement';
import { CirculationDesk } from './pages/admin/CirculationDesk';
import { ReservationsPage } from './pages/admin/ReservationsPage';
import { FinesPage } from './pages/admin/FinesPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { SettingsPage } from './pages/admin/SettingsPage';

// Member Pages
import { MemberDashboard } from './pages/member/MemberDashboard';
import { BrowseCatalogPage } from './pages/member/BrowseCatalogPage';
import { MyBorrowedBooksPage } from './pages/member/MyBorrowedBooksPage';
import { BorrowingHistoryPage } from './pages/member/BorrowingHistoryPage';

// Common
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

// Route Guard Component
interface ProtectedRouteProps {
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner message="Authenticating session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = user?.roles?.some((r) => allowedRoles.includes(r));
    if (!hasRole) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <Outlet />;
};

// Main App Layout Shell
const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Default Home Redirector
const HomeRedirect: React.FC = () => {
  const { isAuthenticated, isAdmin, isLibrarian, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner message="Loading workspace..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) return <Navigate to="/admin" replace />;
  if (isLibrarian) return <Navigate to="/librarian" replace />;
  return <Navigate to="/member" replace />;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Authentication Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Authenticated Root & Role-Specific Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomeRedirect />} />

            {/* Admin Only Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/settings" element={<SettingsPage />} />
            </Route>

            {/* Admin & Librarian Shared Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_LIBRARIAN']} />}>
              <Route path="/librarian" element={<LibrarianDashboard />} />
              <Route path="/admin/books" element={<BookManagement />} />
              <Route path="/admin/inventory" element={<InventoryManagement />} />
              <Route path="/admin/categories" element={<CategoriesPage />} />
              <Route path="/admin/authors" element={<AuthorsPublishersPage />} />
              <Route path="/admin/members" element={<MemberManagement />} />
              <Route path="/circulation" element={<CirculationDesk />} />
              <Route path="/admin/renewals" element={<CirculationDesk />} />
              <Route path="/admin/reports" element={<ReportsPage />} />
            </Route>

            {/* Member and All Roles */}
            <Route path="/catalog" element={<BrowseCatalogPage />} />
            <Route path="/member" element={<MemberDashboard />} />
            <Route path="/member/borrowed" element={<MyBorrowedBooksPage />} />
            <Route path="/member/reservations" element={<ReservationsPage />} />
            <Route path="/member/fines" element={<FinesPage />} />
            <Route path="/member/history" element={<BorrowingHistoryPage />} />

            {/* Admin / Librarian access to Fines and Reservations queues */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_LIBRARIAN']} />}>
              <Route path="/admin/reservations" element={<ReservationsPage />} />
              <Route path="/admin/fines" element={<FinesPage />} />
            </Route>

            {/* User Profile */}
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* 404 Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
