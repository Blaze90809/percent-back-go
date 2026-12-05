import React from 'react';
import { render, screen } from '@testing-library/react';
import { RaceTooltip } from './RaceChart';

jest.mock('axios', () => ({
  get: jest.fn(),
}));

describe('RaceTooltip', () => {
  const samplePayload = [
    {
      dataKey: 'PercentBack',
      name: 'Percent Back',
      value: 40.15,
      color: '#8884d8',
      payload: {
        RaceName: 'Birkie Skate',
        RaceDate: '2026-02-21',
        PercentBack: 40.15,
        Trend: 25.41,
      },
    },
    {
      dataKey: 'Trend',
      name: 'Trend Line',
      value: 25.41,
      color: '#82ca9d',
      payload: {
        RaceName: 'Birkie Skate',
        RaceDate: '2026-02-21',
        PercentBack: 40.15,
        Trend: 25.41,
      },
    },
  ];

  test('renders nothing when inactive or payload is empty', () => {
    const { container, rerender } = render(
      <RaceTooltip active={false} payload={samplePayload} label="2026-02-21" />
    );
    expect(container).toBeEmptyDOMElement();

    rerender(<RaceTooltip active={true} payload={[]} label="2026-02-21" />);
    expect(container).toBeEmptyDOMElement();
  });

  test('shows race name prominently above the date and series values', () => {
    render(<RaceTooltip active={true} payload={samplePayload} label="2026-02-21" />);

    const raceName = screen.getByText('Birkie Skate');
    const raceDate = screen.getByText('2026-02-21');
    const percentBack = screen.getByText('Percent Back : 40.15');
    const trendLine = screen.getByText('Trend Line : 25.41');

    expect(raceName).toBeInTheDocument();
    expect(raceDate).toBeInTheDocument();
    expect(percentBack).toBeInTheDocument();
    expect(trendLine).toBeInTheDocument();

    // Race name appears before the date in DOM order
    expect(raceName.compareDocumentPosition(raceDate)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('falls back to date as header when race name is missing', () => {
    const payloadWithoutName = [
      {
        dataKey: 'PercentBack',
        name: 'Percent Back',
        value: 32.95,
        color: '#8884d8',
        payload: {
          RaceName: '   ',
          RaceDate: '2026-09-19',
          PercentBack: 32.95,
        },
      },
    ];

    render(<RaceTooltip active={true} payload={payloadWithoutName} label="2026-09-19" />);

    expect(screen.getAllByText('2026-09-19')).toHaveLength(1);
    expect(screen.getByText('Percent Back : 32.95')).toBeInTheDocument();
  });
});
