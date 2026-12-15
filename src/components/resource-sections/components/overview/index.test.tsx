import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';

import Overview from '.';

const coverage = { startDate: '2020-01-01', endDate: '2021-01-01' };

// The coverage stack's element children: entries and the separators between
// them (StackSeparator is a plain div).
const renderCoverageStack = (temporalCoverage: unknown[]) => {
  const view = render(
    <Overview
      loading={false}
      {...{ '@type': 'Dataset' }}
      temporalCoverage={temporalCoverage as any}
      spatialCoverage={[{ name: 'Mali' }] as any}
    />,
  );
  const count = screen.getByText('Geographic Coverage').parentElement!.children
    .length;
  view.unmount();
  return count;
};

describe('Overview spatiotemporal coverage', () => {
  it('skips empty temporal entries, adding no separator for them', () => {
    expect(renderCoverageStack([null, coverage, null])).toBe(
      renderCoverageStack([coverage]),
    );
  });
});
