import { render, act } from '@testing-library/react';
import { vi } from 'vitest';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { MemoryRouter } from 'react-router-dom';

// Mock useWebSocket to capture the onMessage callback
let capturedOnMessage = null;
vi.mock('../hooks/useWebSocket', () => ({
  useWebSocket: vi.fn((onMessage) => { capturedOnMessage = onMessage; }),
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 1, name: 'Test' }, loading: false, logout: vi.fn() }),
}));

vi.mock('../api/client', () => ({
  api: { get: vi.fn(() => Promise.resolve({ transactions: [], total: 0 })) },
}));

vi.mock('../pages/Dashboard', () => ({
  default: () => <div>Dashboard</div>,
}));
vi.mock('../pages/TransactionsPage', () => ({ default: () => <div /> }));
vi.mock('../pages/CategoriesPage', () => ({ default: () => <div /> }));
vi.mock('../pages/BudgetPage', () => ({ default: () => <div /> }));

import App from '../App';

describe('WebSocket budget alert → toast', () => {
  beforeEach(() => {
    capturedOnMessage = null;
    toast.dismiss();
  });

  it('shows toast when alert is received', async () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
        <Toaster />
      </MemoryRouter>
    );

    expect(capturedOnMessage).not.toBeNull();

    await act(async () => {
      capturedOnMessage({ type: 'alert', threshold: 80, month: '2026-04', spent: 543, budget: 600 });
    });

    expect(getByText(/80%/)).toBeInTheDocument();
    expect(getByText(/543/)).toBeInTheDocument();
  });

  it('shows correct emoji for 100% alert', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
        <Toaster />
      </MemoryRouter>
    );

    await act(async () => {
      capturedOnMessage({ type: 'alert', threshold: 100, month: '2026-04', spent: 600, budget: 600 });
    });

    expect(document.body.textContent).toContain('🔴');
  });
});
