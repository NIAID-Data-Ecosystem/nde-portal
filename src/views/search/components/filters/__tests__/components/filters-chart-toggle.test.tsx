import React from 'react';
import { fireEvent, render, screen } from 'src/__tests__/utils/render';
import { formatText } from 'src/components/rich-text';

import {
  FiltersChartToggle,
  FiltersDisclaimer,
} from '../../components/filters-chart-toggle';
import FILTERS_COPY from '../../filters-copy.json';

describe('filters/components/filters-chart-toggle', () => {
  it('renders disclaimer copy', () => {
    render(<FiltersDisclaimer />);
    expect(
      screen.getByText(/show or hide the display of its chart/i),
    ).toBeInTheDocument();
  });

  it('sets aria label based on active state and handles click', () => {
    const onClick = jest.fn();
    const { rerender } = render(
      <FiltersChartToggle isActive={false} name='Topic' onClick={onClick} />,
    );

    const addBtn = screen.getByRole('button', {
      name: formatText(FILTERS_COPY.chartToggle.addLabel, { name: 'Topic' }),
    });
    fireEvent.click(addBtn);
    expect(onClick).toHaveBeenCalled();

    rerender(<FiltersChartToggle isActive name='Topic' onClick={onClick} />);
    expect(
      screen.getByRole('button', {
        name: formatText(FILTERS_COPY.chartToggle.removeLabel, {
          name: 'Topic',
        }),
      }),
    ).toBeInTheDocument();
  });
});
