import { render, screen } from '@testing-library/react';
import BudgetProgressBar from '../components/BudgetProgressBar';

describe('BudgetProgressBar', () => {
  it('renders spent and limit amounts', () => {
    render(<BudgetProgressBar spent={300} limit={600} />);
    expect(screen.getByText(/300\.00/)).toBeInTheDocument();
    expect(screen.getByText(/600\.00/)).toBeInTheDocument();
  });

  it('shows correct percentage', () => {
    render(<BudgetProgressBar spent={300} limit={600} />);
    expect(screen.getByText('50.0% used')).toBeInTheDocument();
  });

  it('caps at 100% when over budget', () => {
    render(<BudgetProgressBar spent={700} limit={600} />);
    expect(screen.getByText('100.0% used')).toBeInTheDocument();
  });

  it('applies red color at 100%', () => {
    const { container } = render(<BudgetProgressBar spent={600} limit={600} />);
    const bar = container.querySelector('.bg-red-500');
    expect(bar).not.toBeNull();
  });

  it('applies green color below 50%', () => {
    const { container } = render(<BudgetProgressBar spent={200} limit={600} />);
    const bar = container.querySelector('.bg-green-500');
    expect(bar).not.toBeNull();
  });
});
