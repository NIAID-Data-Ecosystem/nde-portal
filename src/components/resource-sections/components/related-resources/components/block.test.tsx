import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';

import { RelatedResourceBlock } from './block';

// The section's heading names the parent property, so fields use their own
// label, even those the schema only labels elsewhere.
describe('RelatedResourceBlock', () => {
  it('labels the encoding format "Format"', () => {
    render(
      <RelatedResourceBlock
        data={{ name: 'Protocol', encodingFormat: ['application/pdf', 'csv'] }}
      />,
    );
    expect(screen.getByText('Format')).toBeInTheDocument();
    expect(screen.getByText(/application\/pdf/)).toBeInTheDocument();
  });

  it("labels the citation's PubMed ID", () => {
    render(
      <RelatedResourceBlock
        data={{ name: 'Study', citation: { pmid: '31296739' } }}
      />,
    );
    expect(screen.getByText('PubMed ID: 31296739')).toBeInTheDocument();
  });
});
