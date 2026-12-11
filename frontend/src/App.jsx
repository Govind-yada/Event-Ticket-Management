import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import EventsPage from './pages/EventsPage';
import EventDetailsPage from './pages/EventDetailsPage';
import MyBookingsPage from './pages/MyBookingsPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminEventsPage from './pages/AdminEventsPage';
import AdminEventFormPage from './pages/AdminEventFormPage';
import AdminAddSeatsPage from './pages/AdminAddSeatsPage';
import AdminBookingsPage from './pages/AdminBookingsPage';

function AdminRoutesWrapper({ children }) {
  return (
    <ProtectedRoute requiredRole="admin">
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

function UserRoutesWrapper({ children }) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  );
}

export function AppRoutes() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <MainLayout>
                <LoginPage />
              </MainLayout>
            }
          />
          <Route
            path="/register"
            element={
              <MainLayout>
                <RegisterPage />
              </MainLayout>
            }
          />

          {/* Authenticated User Routes */}
          <Route
            path="/"
            element={
              <UserRoutesWrapper>
                <HomePage />
              </UserRoutesWrapper>
            }
          />
          <Route
            path="/events"
            element={
              <UserRoutesWrapper>
                <EventsPage />
              </UserRoutesWrapper>
            }
          />
          <Route
            path="/events/:id"
            element={
              <UserRoutesWrapper>
                <EventDetailsPage />
              </UserRoutesWrapper>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <UserRoutesWrapper>
                <MyBookingsPage />
              </UserRoutesWrapper>
            }
          />
          <Route
            path="/bookings/confirmation"
            element={
              <UserRoutesWrapper>
                <BookingConfirmationPage />
              </UserRoutesWrapper>
            }
          />
          <Route
            path="/profile"
            element={
              <UserRoutesWrapper>
                <ProfilePage />
              </UserRoutesWrapper>
            }
          />

          {/* Admin Routes with Sidebar Layout */}
          <Route
            path="/admin"
            element={
              <AdminRoutesWrapper>
                <AdminDashboardPage />
              </AdminRoutesWrapper>
            }
          />
          <Route
            path="/admin/events"
            element={
              <AdminRoutesWrapper>
                <AdminEventsPage />
              </AdminRoutesWrapper>
            }
          />
          <Route
            path="/admin/events/new"
            element={
              <AdminRoutesWrapper>
                <AdminEventFormPage />
              </AdminRoutesWrapper>
            }
          />
          <Route
            path="/admin/events/:id/edit"
            element={
              <AdminRoutesWrapper>
                <AdminEventFormPage />
              </AdminRoutesWrapper>
            }
          />
          <Route
            path="/admin/events/:id/add-seats"
            element={
              <AdminRoutesWrapper>
                <AdminAddSeatsPage />
              </AdminRoutesWrapper>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <AdminRoutesWrapper>
                <AdminBookingsPage />
              </AdminRoutesWrapper>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
