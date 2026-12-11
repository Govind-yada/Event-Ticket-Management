import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminEventFormPage from '../pages/AdminEventFormPage';
import AdminEventsPage from '../pages/AdminEventsPage';
import AdminAddSeatsPage from '../pages/AdminAddSeatsPage';
import AdminBookingsPage from '../pages/AdminBookingsPage';
import * as eventService from '../services/eventService';
import * as bookingService from '../services/bookingService';

jest.mock('../services/eventService');
jest.mock('../services/bookingService');

describe('Admin Workflows', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('AdminEventFormPage creates an event and navigates to manage events', async () => {
    const user = userEvent.setup();
    eventService.createEvent.mockResolvedValue({ id: 'e-new', name: 'DevOps Conf' });
    eventService.fetchEvents.mockResolvedValue({ events: [] });

    render(
      <MemoryRouter initialEntries={['/admin/events/new']}>
        <Routes>
          <Route path="/admin/events/new" element={<AdminEventFormPage />} />
          <Route path="/admin/events" element={<AdminEventsPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText(/tech-2027/i), 'DEV-2027');
    await user.type(screen.getByPlaceholderText(/global cloud/i), 'DevOps Conf');
    await user.type(screen.getByPlaceholderText(/grand convention/i), 'Main Hall');
    const dateInput = document.querySelector('input[type="datetime-local"]');
    await user.type(dateInput, '2027-06-15T18:00');
    await user.type(screen.getByPlaceholderText('49.99'), '75');
    await user.type(screen.getByPlaceholderText('150'), '100');

    await user.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() => {
      expect(eventService.createEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: 'DEV-2027',
          name: 'DevOps Conf',
          venue: 'Main Hall',
          ticketPrice: 75,
          availableSeats: 100,
        })
      );
    });
  });

  test('AdminAddSeatsPage adds seats to an existing event', async () => {
    const user = userEvent.setup();
    eventService.fetchEventById.mockResolvedValue({
      id: 'e1',
      eventCode: 'EV-1',
      name: 'Cloud Summit',
      dateTime: futureDate,
      availableSeats: 20,
    });
    eventService.addSeatsToEvent.mockResolvedValue({ id: 'e1', availableSeats: 45 });
    eventService.fetchEvents.mockResolvedValue({ events: [] });

    render(
      <MemoryRouter initialEntries={['/admin/events/e1/add-seats']}>
        <Routes>
          <Route path="/admin/events/:id/add-seats" element={<AdminAddSeatsPage />} />
          <Route path="/admin/events" element={<div>Manage Events Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/current available seats: 20/i)).toBeInTheDocument();
    });

    const input = screen.getByLabelText(/additional seats to release/i);
    await user.clear(input);
    await user.type(input, '25');
    await user.click(screen.getByRole('button', { name: /add seats/i }));

    await waitFor(() => {
      expect(eventService.addSeatsToEvent).toHaveBeenCalledWith('e1', 25);
      expect(screen.getByText('Manage Events Page')).toBeInTheDocument();
    });
  });

  test('AdminBookingsPage renders booking overview stats and rows', async () => {
    bookingService.fetchAllBookings.mockResolvedValue({
      stats: {
        totalBookings: 1,
        confirmedBookings: 1,
        cancelledBookings: 0,
        totalRevenue: 150,
      },
      bookings: [
        {
          id: 'b1',
          tickets: 3,
          totalPrice: 150,
          status: 'confirmed',
          bookingDate: futureDate,
          userId: { name: 'Jane Doe', email: 'jane@test.com' },
          eventId: { name: 'React Conf', eventCode: 'RCT-1' },
        },
      ],
    });

    render(
      <MemoryRouter>
        <AdminBookingsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Booking Overview')).toBeInTheDocument();
    });
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('React Conf')).toBeInTheDocument();
    expect(screen.getAllByText('$150.00').length).toBeGreaterThanOrEqual(1);
  });
});
