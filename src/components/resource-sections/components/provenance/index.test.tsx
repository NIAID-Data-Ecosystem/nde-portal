import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';

import Provenance from '.';

describe('Provenance', () => {
  it('omits "Source information" when there are no sources or publishers', () => {
    render(<Provenance loading={false} type='Dataset' />);
    expect(
      screen.queryByRole('heading', { name: /Source information/ }),
    ).not.toBeInTheDocument();
  });

  it('shows "Source information" with the original source when there is a publisher', () => {
    render(
      <Provenance
        loading={false}
        type='Dataset'
        sdPublisher={[{ name: 'Publisher One' }] as any}
      />,
    );
    expect(
      screen.getByRole('heading', { name: /Source information/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Publisher One')).toBeInTheDocument();
  });
});
