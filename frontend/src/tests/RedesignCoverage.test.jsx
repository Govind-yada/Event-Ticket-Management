import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import HomePage from '../pages/HomePage';
import ProfilePage from '../pages/ProfilePage';
import LoginPage from '../pages/LoginPage';
import * as authService from '../services/authService';
import * as eventService from '../services/eventService';
import * as bookingService from '../services/bookingService';

jest.mock('../services/authService');
jest.mock('../services/eventService');
jest.mock('../services/bookingService');

describe('Redesigned Pages & Microinteractions', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('HomePage renders discovery sections and handles newsletter subscription', async () => {
    const user = userEvent.setup();
    localStorage.setItem('eventpulse_token', 'tok');
    authService.fetchCurrentUser.mockResolvedValue({
      id: 'u1',
      name: 'Maya',
      email: 'maya@test.com',
      role: 'user',
    });
    eventService.fetchEvents.mockResolvedValue({
      events: [
        {
          id: 'e1',
          eventCode: 'AI-01',
          name: 'AI Summit',
          category: 'Technology',
          venue: 'Expo Center',
          dateTime: futureDate,
          ticketPrice: 120,
          availableSeats: 50,
        },
      ],
    });
    bookingService.fetchMyBookings.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <AuthProvider>
          <HomePage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Upcoming Highlights')).toBeInTheDocument();
    });
    expect(screen.getByText('Explore Categories')).toBeInTheDocument();
    expect(screen.getByText('Trending This Week')).toBeInTheDocument();
    expect(screen.getByText('Popular Venues')).toBeInTheDocument();
    expect(screen.getByText('How It Works')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/newsletter email/i), 'maya@example.com');
    await user.click(screen.getByRole('button', { name: /subscribe/i }));
    expect(screen.getByText(/subscribed maya@example.com/i)).toBeInTheDocument();
  });

  test('LoginPage toggles password input visibility', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const pwdInput = screen.getByLabelText(/password/i);
    expect(pwdInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /reveal secret/i }));
    expect(pwdInput).toHaveAttribute('type', 'text');
  });

  test('ProfilePage renders user stats and recent booking activity', async () => {
    localStorage.setItem('eventpulse_token', 'tok');
    authService.fetchCurrentUser.mockResolvedValue({
      id: 'u1',
      name: 'Maya Lin',
      email: 'maya@test.com',
      role: 'user',
    });
    bookingService.fetchMyBookings.mockResolvedValue([
      {
        id: 'bk-1',
        tickets: 2,
        totalPrice: 240,
        status: 'confirmed',
        bookingDate: futureDate,
        eventId: { name: 'AI Summit', dateTime: futureDate },
      },
    ]);

    render(
      <MemoryRouter>
        <AuthProvider>
          <ProfilePage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Maya Lin')).toBeInTheDocument();
    });
    expect(screen.getByText('Recent Booking Activity')).toBeInTheDocument();
    expect(screen.getByText('AI Summit')).toBeInTheDocument();
  });
});
