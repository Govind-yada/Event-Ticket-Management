import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EventDetailsPage from '../pages/EventDetailsPage';
import BookingConfirmationPage from '../pages/BookingConfirmationPage';
import * as eventService from '../services/eventService';
import * as bookingService from '../services/bookingService';

jest.mock('../services/eventService');
jest.mock('../services/bookingService');

describe('EventDetailsPage Booking Flow', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('updates calculated total price and completes ticket booking', async () => {
    const user = userEvent.setup();
    const mockEvent = {
      id: 'evt-100',
      eventCode: 'CONF-100',
      name: 'Cloud Summit',
      category: 'Technology',
      venue: 'Expo Hall',
      dateTime: futureDate,
      ticketPrice: 50,
      availableSeats: 10,
      description: 'Annual cloud architecture summit.',
    };

    eventService.fetchEventById.mockResolvedValue(mockEvent);
    bookingService.bookTickets.mockResolvedValue({
      booking: {
        id: 'bk-999',
        tickets: 2,
        ticketPrice: 50,
        totalPrice: 100,
        status: 'confirmed',
      },
      event: { ...mockEvent, availableSeats: 8 },
    });

    render(
      <MemoryRouter initialEntries={['/events/evt-100']}>
        <Routes>
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/bookings/confirmation" element={<BookingConfirmationPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Cloud Summit')).toBeInTheDocument();
    });

    expect(screen.getByTestId('calculated-total')).toHaveTextContent('$50.00');

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByTestId('calculated-total')).toHaveTextContent('$100.00');

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText('Booking Confirmed!')).toBeInTheDocument();
    });
    expect(bookingService.bookTickets).toHaveBeenCalledWith('evt-100', 2);
    expect(screen.getByText('bk-999')).toBeInTheDocument();
  });
});
