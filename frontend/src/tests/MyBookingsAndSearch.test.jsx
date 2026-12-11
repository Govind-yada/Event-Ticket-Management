import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MyBookingsPage from '../pages/MyBookingsPage';
import EventsPage from '../pages/EventsPage';
import * as bookingService from '../services/bookingService';
import * as eventService from '../services/eventService';

jest.mock('../services/bookingService');
jest.mock('../services/eventService');

describe('MyBookingsPage Cancellation & EventsPage Search', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('cancels a confirmed booking after modal confirmation', async () => {
    const user = userEvent.setup();
    bookingService.fetchMyBookings.mockResolvedValue([
      {
        id: 'booking-12345678',
        tickets: 2,
        totalPrice: 120,
        status: 'confirmed',
        eventId: {
          name: 'Symphony Live',
          category: 'Music',
          venue: 'Opera House',
          dateTime: futureDate,
        },
      },
    ]);
    bookingService.cancelBooking.mockResolvedValue({
      booking: { id: 'booking-12345678', status: 'cancelled' },
    });

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Symphony Live')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /cancel booking/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/cancelled successfully/i);
    });
    expect(bookingService.cancelBooking).toHaveBeenCalledWith('booking-12345678');
  });

  test('searches events with keyword and category filter and handles empty state', async () => {
    const user = userEvent.setup();
    eventService.fetchEvents.mockResolvedValue({
      events: [
        {
          id: 'e1',
          eventCode: 'EV-1',
          name: 'Jazz Night',
          category: 'Music',
          venue: 'Blue Hall',
          dateTime: futureDate,
          ticketPrice: 40,
          availableSeats: 20,
        },
      ],
      pagination: { total: 1, page: 1, totalPages: 1 },
    });
    eventService.searchEvents.mockResolvedValue({
      events: [],
      pagination: { total: 0, page: 1, totalPages: 1 },
    });

    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Jazz Night')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/search events/i), 'NonExistent');
    await user.selectOptions(screen.getByLabelText(/filter by category/i), 'Technology');
    await user.click(screen.getByRole('button', { name: /apply/i }));

    await waitFor(() => {
      expect(screen.getByText('No matching events')).toBeInTheDocument();
    });
    expect(eventService.searchEvents).toHaveBeenCalledWith(
      expect.objectContaining({
        q: 'NonExistent',
        category: 'Technology',
      })
    );
  });
});
