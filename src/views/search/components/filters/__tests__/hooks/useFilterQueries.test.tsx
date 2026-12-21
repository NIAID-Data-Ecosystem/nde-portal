import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import router from 'next-router-mock';
import React from 'react';

import { useFilterQueries } from '../../hooks/useFilterQueries';

// Mock only the fetchSearchResults function so fetchAggregation works correctly
jest.mock('src/utils/api', () => {
  const actual = jest.requireActual('src/utils/api');
  return {
    ...actual,
    fetchSearchResults: jest.fn(),
  };
});

jest.mock('src/views/search/hooks/useAggregation', () => {
  // Get the actual module
  const actual = jest.requireActual('src/views/search/hooks/useAggregation');
  return {
    ...actual,
    fetchAggregation: jest.fn(),
  };
});

jest.mock('src/hooks/api/helpers', () => ({
  fetchMetadata: jest.fn(),
}));

let mockMetadataAvailability = true;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  get SHOW_FILTER_METADATA_AVAILABILITY() {
    return mockMetadataAvailability;
  },
}));

const { fetchSearchResults } = jest.requireMock('src/utils/api');
const { fetchAggregation } = jest.requireMock(
  'src/views/search/hooks/useAggregation',
);
const { fetchMetadata } = jest.requireMock('src/hooks/api/helpers');

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

describe('useFilterQueries', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Set router.isReady to true to enable queries
    router.isReady = true;
    mockMetadataAvailability = true;
  });

  it('fetches standard facet query and includes exists/not-exists terms', async () => {
    fetchSearchResults.mockResolvedValueOnce({
      total: 10,
      facets: {
        'facet.field': {
          _type: 'terms',
          terms: [{ term: 't1', count: 2 }],
          missing: 3,
          other: 5,
          total: 7,
        },
      },
    });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'facet-id',
              name: 'Facet',
              property: 'facet.field',
              description: '',
              category: 'Shared',
              queryType: 'facet',
            },
          ] as any,
          params: {
            q: 'term',
            extra_filter: 'x:y',
            advancedSearch: 'false',
          } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(
        result.current.results?.['facet-id']?.data.length ?? 0,
      ).toBeGreaterThan(0),
    );

    const results = result.current.results;
    expect(results).toBeDefined();
    if (!results) {
      throw new Error('Expected results to be defined');
    }

    expect(result.current.error).toBeNull();
    expect(results['facet-id'].data.map(d => d.term)).toEqual([
      '_exists_',
      't1',
      '-_exists_',
    ]);
    // _exists_ count = total - missing = 10 - 3 = 7
    expect(results['facet-id'].data[0].count).toBe(7);
    // -_exists_ count = missing = 3
    expect(results['facet-id'].data[2].count).toBe(3);
  });

  it('fetches source facet query with metadata grouping', async () => {
    fetchSearchResults.mockResolvedValueOnce({
      total: 5,
      facets: {
        'includedInDataCatalog.name': {
          _type: 'terms',
          terms: [{ term: 'repoA', count: 1 }],
          missing: 0,
          other: 0,
          total: 5,
        },
      },
    });
    fetchMetadata.mockResolvedValue({
      src: {
        a: { sourceInfo: { name: 'repoA', genre: 'IID' } },
      },
    });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'source-id',
              name: 'Source',
              property: 'includedInDataCatalog.name',
              description: '',
              category: 'Shared',
              queryType: 'source',
            },
          ] as any,
          params: { q: 'term' } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(
        result.current.results?.['source-id']?.data.length ?? 0,
      ).toBeGreaterThan(0),
    );
    const results = result.current.results;
    expect(results).toBeDefined();
    if (!results) {
      throw new Error('Expected results to be defined');
    }
    expect(results['source-id'].data[0].groupBy).toBe('IID');
  });

  it('does not reuse the previous terms once a response has none', async () => {
    const sourceFacet = (terms: { term: string; count: number }[]) => ({
      total: terms.length,
      facets: {
        'includedInDataCatalog.name': {
          _type: 'terms',
          terms,
          missing: 0,
          other: 0,
          total: terms.length,
        },
      },
    });
    fetchSearchResults
      .mockResolvedValueOnce(sourceFacet([{ term: 'repoA', count: 5 }]))
      // Nothing matches the new selection.
      .mockResolvedValueOnce(sourceFacet([]));
    fetchMetadata.mockResolvedValue({ src: {} });

    const configs = [
      {
        id: 'source-id',
        name: 'Source',
        property: 'includedInDataCatalog.name',
        description: '',
        category: 'Shared',
        queryType: 'source',
      },
    ] as any;

    const { result, rerender } = renderHook(
      ({ extra_filter }) =>
        useFilterQueries({
          configs,
          params: { q: 'term', extra_filter } as any,
        }),
      { wrapper: createWrapper(), initialProps: { extra_filter: '' } },
    );

    await waitFor(() =>
      expect(result.current.results?.['source-id']?.terms).toHaveLength(1),
    );

    rerender({ extra_filter: '(includedInDataCatalog.name:("none"))' });

    await waitFor(() =>
      expect(result.current.results?.['source-id']?.terms).toEqual([]),
    );
    expect(fetchSearchResults).toHaveBeenCalledTimes(2);
  });

  it('fetches histogram query and appends not-exists count', async () => {
    fetchSearchResults.mockResolvedValueOnce({
      total: 5,
      facets: {
        hist_dates: {
          _type: 'date_histogram',
          terms: [{ term: '2020-01-01', count: 4 }],
          missing: 1,
          other: 0,
          total: 4,
        },
        date: {
          missing: 1,
        },
      },
    });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'date',
              name: 'Date',
              property: 'date',
              description: '',
              category: 'Shared',
              queryType: 'histogram',
            },
          ] as any,
          params: { q: 'term' } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(result.current.results?.date?.data.length ?? 0).toBeGreaterThan(0),
    );
    const results = result.current.results;
    expect(results).toBeDefined();
    if (!results) {
      throw new Error('Expected results to be defined');
    }
    expect(results.date.data.map(d => d.term)).toEqual([
      '2020-01-01',
      '-_exists_',
    ]);
  });

  it('returns empty terms when facets are missing and handles advanced search mode', async () => {
    fetchSearchResults.mockResolvedValueOnce({ total: 0 });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'facet-id',
              name: 'Facet',
              property: 'facet.field',
              description: '',
              category: 'Shared',
              queryType: 'facet',
            },
          ] as any,
          params: { q: 'raw-query', advancedSearch: 'true' } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    const results = result.current.results;
    expect(results).toBeDefined();
    if (!results) {
      throw new Error('Expected results to be defined');
    }
    expect(results['facet-id'].data).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it('respects showMissing: false and does not append -_exists_ term', async () => {
    fetchSearchResults.mockResolvedValueOnce({
      total: 10,
      facets: {
        'facet.field': {
          _type: 'terms',
          terms: [{ term: 't1', count: 2 }],
          missing: 3,
          other: 5,
          total: 7,
        },
      },
    });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'facet-id',
              name: 'Facet',
              property: 'facet.field',
              description: '',
              category: 'Shared',
              queryType: 'facet',
              showMissing: false,
            },
          ] as any,
          params: { q: 'term' } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(
        result.current.results?.['facet-id']?.data.length ?? 0,
      ).toBeGreaterThan(0),
    );
    const results = result.current.results;
    expect(results).toBeDefined();
    if (!results) {
      throw new Error('Expected results to be defined');
    }
    expect(results['facet-id'].data.map(d => d.term)).toEqual([
      '_exists_',
      't1',
    ]);
  });

  it.each([
    ['lists "No" at 0, like "Any" and the values', true, [0]],
    ['leaves "No" out at 0 without the flag', false, []],
  ])('%s', async (_, flag, noCounts) => {
    mockMetadataAvailability = flag;
    fetchSearchResults.mockResolvedValueOnce({
      total: 10,
      facets: {
        'facet.field': {
          _type: 'terms',
          terms: [{ term: 't1', count: 10 }],
          missing: 0,
          other: 0,
          total: 10,
        },
      },
    });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'facet-id',
              name: 'Facet',
              property: 'facet.field',
              description: '',
              category: 'Shared',
              queryType: 'facet',
            },
          ] as any,
          params: { q: 'term' } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(result.current.results?.['facet-id']?.data.length).toBeTruthy(),
    );
    const data = result.current.results!['facet-id'].data;
    expect(data.find(d => d.term === '_exists_')?.count).toBe(10);
    expect(data.filter(d => d.term === '-_exists_').map(d => d.count)).toEqual(
      noCounts,
    );
  });

  // The Content Type filter aggregates over about.name and
  // exampleOfWork.about.name.raw.
  it('merges the facets of a filter that spans several API fields', async () => {
    fetchSearchResults.mockResolvedValueOnce({
      total: 1000,
      facets: {
        'about.name': {
          _type: 'terms',
          terms: [
            { term: 'Genome', count: 500 },
            { term: 'Image', count: 20 },
          ],
          missing: 250,
          other: 0,
          total: 520,
        },
        'exampleOfWork.about.name.raw': {
          _type: 'terms',
          terms: [
            { term: 'Genome', count: 300 },
            { term: 'Tomogram', count: 100 },
          ],
          missing: 600,
          other: 0,
          total: 400,
        },
      },
    });

    const { result } = renderHook(
      () =>
        useFilterQueries({
          configs: [
            {
              id: 'about.name',
              name: 'Content Type',
              property: 'about.name',
              description: '',
              category: 'Shared',
              queryType: 'facet',
              showMissing: false,
            },
          ] as any,
          params: { q: 'term' } as any,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(
        result.current.results?.['about.name']?.data.length ?? 0,
      ).toBeGreaterThan(0),
    );
    const results = result.current.results;
    if (!results) {
      throw new Error('Expected results to be defined');
    }

    const terms = results['about.name'].data;
    expect(terms.map(d => d.term)).toEqual([
      '_exists_',
      'Genome',
      'Tomogram',
      'Image',
    ]);
    // Genome overlaps both fields: max(500, 300), never the sum.
    expect(terms.find(d => d.term === 'Genome')?.count).toBe(500);
    // Tomogram only exists on exampleOfWork.
    expect(terms.find(d => d.term === 'Tomogram')?.count).toBe(100);
    // "Any" comes from the field matching the most records: 1000 - 250.
    expect(terms[0].count).toBe(750);
  });

  describe('facetAggregations', () => {
    const config = {
      id: 'facet-id',
      name: 'Facet',
      property: 'facet.field',
      description: '',
      category: 'sharedDataset',
      queryType: 'facet',
    } as any;

    const response = (terms: [string, number][]) => ({
      results: [],
      total: 100,
      facets: {
        'facet.field': {
          _type: 'terms',
          terms: terms.map(([term, count]) => ({ term, count })),
          missing: 0,
          other: 0,
          total: 100,
        },
      },
    });

    const settled = (data: any) => ({
      data,
      isPending: false,
      isFetching: false,
      error: null,
    });
    const LOADING = {
      data: undefined,
      isPending: true,
      isFetching: true,
      error: null,
    };

    const termCounts = (current: any) =>
      current.results['facet-id'].terms.map((t: any) => [t.term, t.count]);

    it("reads a filter's counts from its own query instead of its category's", () => {
      const { result } = renderHook(
        () =>
          useFilterQueries({
            configs: [config],
            params: { q: 'term' } as any,
            enableMainAggregation: false,
            sharedDatasetAggregation: settled(response([['a', 5]])),
            facetAggregations: {
              'facet-id': settled(
                response([
                  ['a', 40],
                  ['b', 30],
                ]),
              ),
            },
          }),
        { wrapper: createWrapper() },
      );

      expect(termCounts(result.current)).toEqual([
        ['_exists_', 100],
        ['a', 40],
        ['b', 30],
        ['-_exists_', 0],
      ]);
    });

    // Another filter's selection changed: the own query has a new key and no
    // response yet.
    it('shows the last settled terms as updating while its own query loads', () => {
      const { result, rerender } = renderHook(
        ({ own }) =>
          useFilterQueries({
            configs: [config],
            params: { q: 'term' } as any,
            enableMainAggregation: false,
            sharedDatasetAggregation: settled(response([['a', 5]])),
            facetAggregations: { 'facet-id': own },
          }),
        {
          wrapper: createWrapper(),
          initialProps: { own: settled(response([['a', 40]])) as any },
        },
      );

      rerender({ own: LOADING });

      expect(termCounts(result.current)).toEqual([
        ['_exists_', 100],
        ['a', 40],
        ['-_exists_', 0],
      ]);
      expect(result.current.results?.['facet-id'].loading).toBe(false);
      expect(result.current.results?.['facet-id'].isUpdating).toBe(true);
      expect(result.current.loading).toBe(false);
      expect(result.current.isUpdating).toBe(true);
    });

    it('shows loading when there are no settled terms to show', () => {
      const { result } = renderHook(
        () =>
          useFilterQueries({
            configs: [config],
            params: { q: 'term' } as any,
            enableMainAggregation: false,
            sharedDatasetAggregation: settled(response([['a', 5]])),
            facetAggregations: { 'facet-id': LOADING },
          }),
        { wrapper: createWrapper() },
      );

      expect(result.current.results?.['facet-id'].loading).toBe(true);
      expect(result.current.loading).toBe(true);
    });
  });
});
