import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import router from 'next-router-mock';
import React from 'react';
import {
  SHARED_DATASET_EXTRA_FILTER,
  useSharedDatasetAggregation,
} from 'src/views/search/hooks/useSharedDatasetAggregation';

import { FILTER_CONFIGS } from '../../config';
import { useFilterQueries } from '../../hooks/useFilterQueries';
import { useOwnFacetAggregations } from '../../hooks/useOwnFacetAggregations';
import { useScopedAggregations } from '../../hooks/useScopedAggregations';
import { SelectedFilterType } from '../../types';
import { queryFilterObject2String } from '../../utils/query-string';

jest.mock('src/utils/api', () => ({
  ...jest.requireActual('src/utils/api'),
  fetchSearchResults: jest.fn(),
}));

jest.mock('src/hooks/api/helpers', () => ({
  fetchMetadata: jest.fn().mockResolvedValue({}),
}));

const { fetchSearchResults } = jest.requireMock('src/utils/api');

const SOURCE = 'includedInDataCatalog.name';
const PATHOGEN = 'infectiousAgent.displayName.raw';

const getConfig = (id: string) => {
  const config = FILTER_CONFIGS.find(c => c.id === id);
  if (!config) throw new Error(`No filter config "${id}"`);
  return config;
};
const sourceConfig = getConfig('includedInDataCatalog');
const pathogenConfig = getConfig(PATHOGEN);
const speciesConfig = getConfig('species.displayName.raw');
const dateConfig = getConfig('date');

const PARAMS = { q: 'asthma', use_ai_search: 'false' };

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

// The `extra_filter` the Shared/Dataset aggregation sends for `filters`.
const sharedDatasetFilter = (filters: SelectedFilterType) => {
  const selected = queryFilterObject2String(filters);
  return selected
    ? `${selected} AND ${SHARED_DATASET_EXTRA_FILTER}`
    : SHARED_DATASET_EXTRA_FILTER;
};

const facet = (terms: [string, number][], missing = 0) => ({
  _type: 'terms',
  terms: terms.map(([term, count]) => ({ term, count })),
  missing,
  other: 0,
  total: terms.reduce((sum, [, count]) => sum + count, 0),
});

describe('useOwnFacetAggregations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    router.isReady = true;
    fetchSearchResults.mockResolvedValue({ results: [], total: 0, facets: {} });
  });

  it('counts each selected filter without its own selections, and only those filters', async () => {
    const filters = {
      [SOURCE]: ['Zenodo'],
      [PATHOGEN]: ['Enterovirus'],
      date: ['2020-01-01', '2021-12-31'],
    };

    const { result } = renderHook(
      () =>
        useOwnFacetAggregations({
          configs: [sourceConfig, pathogenConfig, speciesConfig, dateConfig],
          filters,
          params: PARAMS,
          enabled: true,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() =>
      expect(result.current[sourceConfig.id]?.data).toBeDefined(),
    );
    await waitFor(() =>
      expect(result.current[pathogenConfig.id]?.data).toBeDefined(),
    );

    // No query for Species (nothing selected) or the date histogram (excluded).
    expect(Object.keys(result.current).sort()).toEqual(
      [sourceConfig.id, pathogenConfig.id].sort(),
    );

    const sentFilters = fetchSearchResults.mock.calls.map(
      ([params]: any[]) => params.extra_filter,
    );
    expect(sentFilters).toHaveLength(2);
    expect(sentFilters).toEqual(
      expect.arrayContaining([
        sharedDatasetFilter({
          [PATHOGEN]: ['Enterovirus'],
          date: ['2020-01-01', '2021-12-31'],
        }),
        sharedDatasetFilter({
          [SOURCE]: ['Zenodo'],
          date: ['2020-01-01', '2021-12-31'],
        }),
      ]),
    );
  });

  // Selecting a filter's first value leaves its query unchanged, so the list
  // keeps its counts and order.
  it("shares the cache entry of the filter's category aggregation", async () => {
    const wrapper = createWrapper();

    const { result } = renderHook(
      () => ({
        own: useOwnFacetAggregations({
          configs: [sourceConfig],
          filters: { [SOURCE]: ['Zenodo'] },
          params: PARAMS,
          enabled: true,
        }),
        beforeSelecting: useSharedDatasetAggregation({
          ...PARAMS,
          extra_filter: '',
        }),
      }),
      { wrapper },
    );

    await waitFor(() =>
      expect(result.current.own[sourceConfig.id]?.data).toBeDefined(),
    );
    expect(result.current.beforeSelecting.data).toBe(
      result.current.own[sourceConfig.id].data,
    );
    expect(fetchSearchResults).toHaveBeenCalledTimes(1);
  });

  it('sends nothing until enabled', () => {
    renderHook(
      () =>
        useOwnFacetAggregations({
          configs: [sourceConfig],
          filters: { [SOURCE]: ['Zenodo'] },
          params: PARAMS,
          enabled: false,
        }),
      { wrapper: createWrapper() },
    );

    expect(fetchSearchResults).not.toHaveBeenCalled();
  });

  it('keeps a selected filter listing its other values, while other filters apply the selection', async () => {
    const filters = { [SOURCE]: ['Zenodo'] };
    const allRecords = {
      total: 32856,
      facets: {
        [SOURCE]: facet([
          ['NCBI GEO', 20977],
          ['Figshare', 6169],
          ['Zenodo', 315],
        ]),
        [PATHOGEN]: facet(
          [
            ['Enterovirus', 86],
            ['Binary', 30],
          ],
          31432,
        ),
      },
    };
    const zenodoRecords = {
      total: 315,
      facets: {
        [SOURCE]: facet([['Zenodo', 315]]),
        [PATHOGEN]: facet([['Binary', 7]], 277),
      },
    };
    fetchSearchResults.mockImplementation(async (params: any) =>
      params.extra_filter === sharedDatasetFilter(filters)
        ? { results: [], ...zenodoRecords }
        : { results: [], ...allRecords },
    );

    const configs = [sourceConfig, pathogenConfig];
    const { result } = renderHook(
      () => {
        const extra_filter = queryFilterObject2String(filters) || '';
        return useFilterQueries({
          configs,
          params: { ...PARAMS, extra_filter },
          enableMainAggregation: false,
          ...useScopedAggregations(
            { ...PARAMS, extra_filter },
            { enabled: true },
          ),
          facetAggregations: useOwnFacetAggregations({
            configs,
            filters,
            params: PARAMS,
            enabled: true,
          }),
        });
      },
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    await waitFor(() => expect(result.current.isUpdating).toBe(false));

    const counts = (id: string) =>
      Object.fromEntries(
        result.current.results![id].terms.map(t => [t.term, t.count]),
      );

    // Sources ignores its own selection, so it lists every source.
    expect(counts(sourceConfig.id)).toEqual({
      'NCBI GEO': 20977,
      Figshare: 6169,
      Zenodo: 315,
    });
    // Pathogen Species counts only Zenodo records, "Any" included
    // (315 records, 277 of them without a pathogen).
    expect(counts(pathogenConfig.id)).toEqual({
      _exists_: 38,
      Binary: 7,
      '-_exists_': 277,
    });
  });
});
