import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventCard from '../components/EventCard';

describe('EventCard', () => {
  const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

  test('displays event details and active Book Now link for available future event', () => {
    render(
      <MemoryRouter>
        <EventCard
          event={{
            id: 'evt1',
            eventCode: 'TECH-01',
            name: 'AI Architecture Conf',
            category: 'Technology',
            venue: 'Metro Center',
            dateTime: futureDate,
            ticketPrice: 99,
            availableSeats: 42,
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('AI Architecture Conf')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();
    expect(screen.getByText('Metro Center')).toBeInTheDocument();
    expect(screen.getByText('$99.00')).toBeInTheDocument();
    expect(screen.getByText('42 seats available')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /book now/i })).toHaveAttribute('href', '/events/evt1');
  });

  test('disables booking when event is sold out', () => {
    render(
      <MemoryRouter>
        <EventCard
          event={{
            id: 'evt2',
            eventCode: 'MUS-01',
            name: 'Sold Out Concert',
            category: 'Music',
            venue: 'Main Arena',
            dateTime: futureDate,
            ticketPrice: 60,
            availableSeats: 0,
          }}
        />
      </MemoryRouter>
    );

    const button = screen.getByRole('button', { name: /sold out/i });
    expect(button).toBeDisabled();
  });

  test('disables booking when event has already started', () => {
    const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    render(
      <MemoryRouter>
        <EventCard
          event={{
            id: 'evt3',
            eventCode: 'WRK-01',
            name: 'Past Workshop',
            category: 'Workshop',
            venue: 'Studio B',
            dateTime: pastDate,
            ticketPrice: 25,
            availableSeats: 15,
          }}
        />
      </MemoryRouter>
    );

    const button = screen.getByRole('button', { name: /event started/i });
    expect(button).toBeDisabled();
  });
});
