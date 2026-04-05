import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';

describe('LoginPage', () => {
  it('renders app title', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    expect(screen.getByText('Expense Tracker')).toBeInTheDocument();
  });

  it('renders Google sign-in link', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    const googleLink = screen.getByRole('link', { name: /google/i });
    expect(googleLink).toHaveAttribute('href', '/auth/google');
  });

  it('renders GitHub sign-in link', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    const githubLink = screen.getByRole('link', { name: /github/i });
    expect(githubLink).toHaveAttribute('href', '/auth/github');
  });

  it('renders subtitle text', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    expect(screen.getByText(/sign in to manage/i)).toBeInTheDocument();
  });
});
