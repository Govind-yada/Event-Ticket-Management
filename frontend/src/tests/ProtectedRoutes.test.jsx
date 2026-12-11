import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import * as authService from '../services/authService';
import * as eventService from '../services/eventService';
import * as bookingService from '../services/bookingService';

jest.mock('../services/authService');
jest.mock('../services/eventService');
jest.mock('../services/bookingService');

describe('Route Protection & Role-Based Authorization', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('redirects unauthenticated visitors from protected routes to /login', async () => {
    render(
      <MemoryRouter initialEntries={['/events']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Welcome back')).toBeInTheDocument();
    });
  });

  test('prevents standard user from accessing /admin and allows admin user', async () => {
    localStorage.setItem('eventpulse_token', 'valid-token');
    authService.fetchCurrentUser.mockResolvedValue({
      id: 'u1',
      name: 'Standard User',
      email: 'user@test.com',
      role: 'user',
    });
    eventService.fetchEvents.mockResolvedValue({ events: [], pagination: { total: 0 } });

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/upcoming highlights/i)).toBeInTheDocument();
    });
    expect(screen.queryByText('Admin Console')).not.toBeInTheDocument();
    unmount();

    authService.fetchCurrentUser.mockResolvedValue({
      id: 'a1',
      name: 'Admin User',
      email: 'admin@test.com',
      role: 'admin',
    });
    bookingService.fetchAllBookings.mockResolvedValue({
      bookings: [],
      stats: { totalBookings: 0, confirmedBookings: 0, totalRevenue: 0, totalTicketsSold: 0 },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Admin Console' })).toBeInTheDocument();
    });
  });
});
