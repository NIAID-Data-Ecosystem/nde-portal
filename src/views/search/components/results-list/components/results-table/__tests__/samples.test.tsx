import mockRouter from 'next-router-mock';
import React from 'react';
import { act, render, screen, within } from 'src/__tests__/utils/render';
import { FormattedResource } from 'src/utils/api/types';

import { SAMPLE_COLUMNS, samplesTable } from '../tables/samples';

/*
The Samples table's own cells and defaults. What every Search table shares
(sorting, preferences including its required Identifier, "No data", the
customizer) is in search-tables.test.tsx.
*/

const RESULTS = [
  {
    _id: '_abc123',
    id: 'abc123',
    '@type': 'Sample',
    identifier: 'SAMN001',
    url: 'https://www.ncbi.nlm.nih.gov/biosample/SAMN001',
    name: 'stool sample from donor 4',
    includedInDataCatalog: [
      { name: 'NCBI BioSample', url: 'https://www.ncbi.nlm.nih.gov/biosample' },
      { name: 'ImmPort', archivedAt: 'https://www.immport.org/s/1' },
    ],
    sex: 'female',
    species: [{ name: 'Homo sapiens', url: 'https://example.org/9606' }],
    sampleType: [{ name: 'stool' }],
  },
  {
    _id: '_def456',
    id: 'def456',
    '@type': 'Sample',
    // An array identifier isn't shown; the `_id` stands in.
    identifier: ['x', 'y'],
    name: 'blood sample',
  },
] as unknown as FormattedResource[];

const { Table } = samplesTable;

const setup = async () => {
  render(<Table results={RESULTS} loading={false} onSortChange={jest.fn()} />);
  await act(async () => {});
};

const table = () =>
  screen.getByRole('table', { name: 'Sample search results' });
const headerTitles = () =>
  within(table())
    .getAllByRole('columnheader')
    .map(th => th.textContent);

const cell = (header: string, row = 1) => {
  const index = headerTitles().indexOf(header);
  const tr = within(table()).getAllByRole('row')[row];
  return within(within(tr).getAllByRole('cell')[index]);
};

beforeEach(() => {
  window.localStorage.clear();
  mockRouter.setCurrentUrl('/search?q=stool&tab=s');
});

describe('Samples table', () => {
  it('shows its ten default columns, Identifier first', async () => {
    await setup();
    expect(headerTitles()).toEqual([
      'Identifier',
      'Name',
      'Date',
      'Source',
      'Description',
      'Host Species',
      'Conditions of Access',
      'Sex',
      'Funder',
      'Funding ID',
    ]);
    // The rest are offered in Customize Columns.
    expect(SAMPLE_COLUMNS).toHaveLength(28);
  });

  it('links the identifier to the sample at its source, falling back to the _id', async () => {
    await setup();
    expect(
      cell('Identifier').getByRole('link', { name: /SAMN001/ }),
    ).toHaveAttribute('href', 'https://www.ncbi.nlm.nih.gov/biosample/SAMN001');
    // No url: plain text.
    expect(cell('Identifier', 2).getByText('DEF456')).toBeInTheDocument();
    expect(cell('Identifier', 2).queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows the name as plain text, capitalized', async () => {
    await setup();
    expect(
      cell('Name').getByText('Stool sample from donor 4'),
    ).toBeInTheDocument();
    expect(cell('Name').queryByRole('link')).not.toBeInTheDocument();
  });

  it('lists every catalog the sample is in, preferring archived URLs', async () => {
    await setup();
    const source = cell('Source');
    expect(
      source.getByRole('link', { name: /NCBI BioSample/ }),
    ).toHaveAttribute('href', 'https://www.ncbi.nlm.nih.gov/biosample');
    expect(source.getByRole('link', { name: /ImmPort/ })).toHaveAttribute(
      'href',
      'https://www.immport.org/s/1',
    );
  });

  it('shows term values as the other search tables do', async () => {
    await setup();
    expect(cell('Sex').getByText('Female')).toBeInTheDocument();
    expect(
      cell('Host Species').getByRole('link', { name: /Homo sapiens/ }),
    ).toHaveAttribute('href', 'https://example.org/9606');
  });

  describe('locations', () => {
    const LOCATION_RESULTS = [
      {
        _id: '_new',
        id: 'new',
        '@type': 'Sample',
        identifier: 'NEW',
        spatialCoverage: [
          { name: 'Kenya', locationType: 'collection' },
          { name: 'ATCC repository', locationType: ['item location'] },
          {
            name: 'Lab freezer',
            locationType: ['collection', 'Item Location'],
          },
          // Untyped coverage belongs to neither column.
          { name: 'Somewhere' },
        ],
        // Ignored when spatialCoverage has places of the type.
        locationOfOrigin: [{ name: 'Old origin' }],
      },
      {
        _id: '_legacy',
        id: 'legacy',
        '@type': 'Sample',
        identifier: 'LEGACY',
        spatialCoverage: { name: 'Untyped only' },
        locationOfOrigin: [{ name: 'Peru' }],
        itemLocation: 'BEI Resources',
      },
      { _id: '_none', id: 'none', '@type': 'Sample', identifier: 'NONE' },
    ] as unknown as FormattedResource[];

    const setupLocations = async () => {
      const ids = SAMPLE_COLUMNS.map(c => c.id);
      window.localStorage.setItem(
        'nde:table:search-samples:v1',
        JSON.stringify({ v: 1, visible: ids, order: ids }),
      );
      render(
        <Table
          results={LOCATION_RESULTS}
          loading={false}
          onSortChange={jest.fn()}
        />,
      );
      await act(async () => {});
    };

    it('reads places from spatialCoverage by locationType', async () => {
      await setupLocations();
      const origin = cell('Location of Origin');
      expect(origin.getByText('Kenya')).toBeInTheDocument();
      expect(origin.getByText('Lab freezer')).toBeInTheDocument();
      expect(origin.queryByText('ATCC repository')).not.toBeInTheDocument();
      expect(origin.queryByText('Old origin')).not.toBeInTheDocument();
      expect(origin.queryByText('Somewhere')).not.toBeInTheDocument();

      const held = cell('Item Location');
      expect(held.getByText('ATCC repository')).toBeInTheDocument();
      expect(held.getByText('Lab freezer')).toBeInTheDocument();
      expect(held.queryByText('Kenya')).not.toBeInTheDocument();
    });

    it('falls back to the old fields for records not yet re-crawled', async () => {
      await setupLocations();
      expect(
        cell('Location of Origin', 2).getByText('Peru'),
      ).toBeInTheDocument();
      expect(
        cell('Item Location', 2).getByText('BEI Resources'),
      ).toBeInTheDocument();
      expect(
        cell('Location of Origin', 2).queryByText('Untyped only'),
      ).not.toBeInTheDocument();
    });

    it('shows "No data" when there are no locations', async () => {
      await setupLocations();
      expect(
        cell('Location of Origin', 3).getByText('No data'),
      ).toBeInTheDocument();
      expect(cell('Item Location', 3).getByText('No data')).toBeInTheDocument();
    });
  });
});
