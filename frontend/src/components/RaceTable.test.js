import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import RaceTable from './RaceTable';

const mockGet = jest.fn();
const mockPut = jest.fn();
const mockDelete = jest.fn();

jest.mock(
  'axios',
  () => ({
    __esModule: true,
    default: {
      get: (...args) => mockGet(...args),
      put: (...args) => mockPut(...args),
      delete: (...args) => mockDelete(...args),
    },
  }),
  { virtual: true }
);

const sampleRaces = [
  {
    ID: '507f1f77bcf86cd799439011',
    RaceName: 'Birkie Skate',
    RaceDate: '2026-02-21',
    RaceDistance: 50,
    PercentBack: 12.5,
  },
];

describe('RaceTable edit modal', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPut.mockReset();
    mockDelete.mockReset();
    localStorage.setItem('token', 'test-token');
    mockGet.mockResolvedValue({ data: sampleRaces });
  });

  afterEach(() => {
    localStorage.clear();
  });

  test('opens edit dialog and saves updated name and distance while keeping existing percent back', async () => {
    mockPut.mockResolvedValue({
      data: {
        ...sampleRaces[0],
        RaceName: 'Birkie Classic',
        RaceDistance: 55,
      },
    });

    render(<RaceTable />);

    await screen.findByText('Birkie Skate');

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const dialog = screen.getByRole('dialog', { name: /edit race/i });
    const nameInput = within(dialog).getByLabelText(/race name/i);
    const distanceInput = within(dialog).getByLabelText(/race distance/i);

    expect(nameInput).toHaveValue('Birkie Skate');
    expect(distanceInput).toHaveValue(50);
    expect(within(dialog).getByText('12.50%')).toBeInTheDocument();

    fireEvent.change(nameInput, { target: { value: 'Birkie Classic' } });
    fireEvent.change(distanceInput, { target: { value: '55' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith(
        '/api/races/update/507f1f77bcf86cd799439011',
        {
          raceName: 'Birkie Classic',
          raceDate: '2026-02-21',
          raceDistance: 55,
          percentBack: 12.5,
        },
        { headers: { Authorization: 'Bearer test-token' } }
      );
    });

    await screen.findByText('Birkie Classic');
    expect(screen.getByText('55')).toBeInTheDocument();
  });

  test('recalculates percent back when both race times are entered', async () => {
    mockPut.mockResolvedValue({
      data: {
        ...sampleRaces[0],
        PercentBack: 10,
      },
    });

    render(<RaceTable />);

    await screen.findByText('Birkie Skate');
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const dialog = screen.getByRole('dialog', { name: /edit race/i });
    fireEvent.change(within(dialog).getByLabelText(/your race time/i), {
      target: { value: '1100' },
    });
    fireEvent.change(within(dialog).getByLabelText(/first place finisher time/i), {
      target: { value: '1000' },
    });

    expect(within(dialog).getByText('10.00%')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith(
        '/api/races/update/507f1f77bcf86cd799439011',
        {
          raceName: 'Birkie Skate',
          raceDate: '2026-02-21',
          raceDistance: 50,
          percentBack: 10,
        },
        { headers: { Authorization: 'Bearer test-token' } }
      );
    });

    await screen.findByText('10.00');
  });

  test('shows validation error when only one race time is entered', async () => {
    render(<RaceTable />);

    await screen.findByText('Birkie Skate');
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const dialog = screen.getByRole('dialog', { name: /edit race/i });
    fireEvent.change(within(dialog).getByLabelText(/your race time/i), {
      target: { value: '1100' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /save changes/i }));

    expect(
      await within(dialog).findByText(/enter both valid race times/i)
    ).toBeInTheDocument();
    expect(mockPut).not.toHaveBeenCalled();
  });
});
