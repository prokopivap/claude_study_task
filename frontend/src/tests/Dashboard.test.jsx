import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Dashboard from '../pages/Dashboard';

const mockTransactions = [
  { id: 1, amount: 49.99, date: '2026-04-01T00:00:00.000Z', description: 'Lunch', category: { id: 1, name: 'Food' } },
  { id: 2, amount: 120.00, date: '2026-04-02T00:00:00.000Z', description: 'Utilities', category: { id: 2, name: 'Bills' } },
];

const mockBudgets = [
  { id: 1, month: '2026-04', limit: 600, userId: 1 },
];

vi.mock('../api/client', () => ({
  api: {
    get: vi.fn((url) => {
      if (url.includes('/budget')) return Promise.resolve(mockBudgets);
      return Promise.resolve({ transactions: mockTransactions, total: 2 });
    }),
  },
}));

describe('Dashboard', () => {
  it('renders heading', () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('shows spent amount after load', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText(/169\.99/)).toBeInTheDocument();
    });
  });

  it('shows transaction count', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument();
    });
  });

  it('renders recent transaction descriptions', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText('Lunch')).toBeInTheDocument();
      expect(screen.getByText('Utilities')).toBeInTheDocument();
    });
  });

  it('renders budget progress bar', async () => {
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText(/Limit:/)).toBeInTheDocument();
    });
  });
});
