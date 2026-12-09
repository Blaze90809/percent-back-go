import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import Dashboard from './Dashboard';

const mockNavigate = jest.fn();
let mockPathname = '/dashboard/input';

jest.mock(
  'react-router-dom',
  () => {
    const mockReact = require('react');
    return {
      Link: mockReact.forwardRef(({ to, children, ...rest }, ref) =>
        mockReact.createElement('a', { ref, href: to, ...rest }, children)
      ),
      Outlet: () => mockReact.createElement('div', { 'data-testid': 'outlet' }, 'Outlet Content'),
      useNavigate: () => mockNavigate,
      useLocation: () => ({ pathname: mockPathname }),
    };
  },
  { virtual: true }
);

describe('Dashboard responsive navigation', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockPathname = '/dashboard/input';
    localStorage.setItem('token', 'test-token');
  });

  afterEach(() => {
    localStorage.clear();
  });

  test('renders brand title, desktop navigation links, and mobile menu button', () => {
    render(<Dashboard />);

    const header = screen.getByRole('banner');
    expect(within(header).getByText('Percent Back')).toBeInTheDocument();
    expect(screen.getByTestId('outlet')).toBeInTheDocument();

    const primaryNav = screen.getByRole('navigation', { name: /primary navigation/i });
    expect(within(primaryNav).getByRole('link', { name: 'Input' })).toHaveAttribute('aria-current', 'page');
    expect(within(primaryNav).getByRole('link', { name: 'Table' })).toHaveAttribute('href', '/dashboard/table');
    expect(within(primaryNav).getByRole('link', { name: 'Chart' })).toHaveAttribute('href', '/dashboard/chart');
    expect(within(primaryNav).getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/delete-account');
    expect(within(primaryNav).getByRole('button', { name: 'Logout' })).toBeInTheDocument();

    const menuButton = screen.getByRole('button', { name: /open navigation menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('opens mobile drawer with all navigation links and closes on link click', () => {
    render(<Dashboard />);

    const menuButton = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    const mobileNav = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(within(mobileNav).getByRole('link', { name: 'Input' })).toHaveAttribute('href', '/dashboard/input');
    expect(within(mobileNav).getByRole('link', { name: 'Table' })).toHaveAttribute('href', '/dashboard/table');
    expect(within(mobileNav).getByRole('link', { name: 'Chart' })).toHaveAttribute('href', '/dashboard/chart');
    const accountLink = within(mobileNav).getByRole('link', { name: 'Account' });
    expect(accountLink).toHaveAttribute('href', '/delete-account');

    fireEvent.click(accountLink);
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('logs out from mobile drawer and clears auth token', () => {
    render(<Dashboard />);

    fireEvent.click(screen.getByRole('button', { name: /open navigation menu/i }));

    const mobileNav = screen.getByRole('navigation', { name: /mobile navigation/i });
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'Logout' }));

    expect(localStorage.getItem('token')).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  test('closes mobile drawer when close button is clicked', () => {
    render(<Dashboard />);

    const menuButton = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: /close navigation menu/i }));
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });
});
