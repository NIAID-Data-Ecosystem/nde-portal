import DISEASES_COPY from 'configs/content/diseases.json';
import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';

import { LegendContainer, LegendItem } from '../legend';

describe('LegendContainer', () => {
  it('renders the default title and the table header', () => {
    render(<LegendContainer tableHeader='Test Header' />);
    expect(
      screen.getByText(DISEASES_COPY.common.legend.title),
    ).toBeInTheDocument();
    expect(screen.getByText('Test Header')).toBeInTheDocument();
  });

  it('renders with a custom title', () => {
    render(<LegendContainer title='Custom Title' tableHeader='Test Header' />);
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
  });

  it('renders children elements', () => {
    render(
      <LegendContainer tableHeader='Test Header'>
        <div>Child Element</div>
      </LegendContainer>,
    );
    expect(screen.getByText('Child Element')).toBeInTheDocument();
  });
});

describe('LegendItem', () => {
  it('renders with a count', () => {
    render(<LegendItem count={1234}>Label</LegendItem>);
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders without a count', () => {
    render(<LegendItem>Label</LegendItem>);
    expect(screen.queryByText('1,234')).not.toBeInTheDocument();
  });
});
