import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { FetchSearchResultsResponse } from 'src/utils/api/types';

import { FilterConfig, SelectedFilterType } from '../types';
import {
  getFiltersExcludingFacet,
  hasFacetSelection,
  hasOwnFacetCounts,
} from '../utils/own-facet-counts';
import { queryFilterObject2String } from '../utils/query-string';
import { ScopedAggregationQuery } from './useFilterQueries';
import {
  getScopedAggregationQueryOptions,
  ScopedAggregationParams,
} from './useScopedAggregations';

/** One query per selected filter, keyed by filter id. */
export type OwnFacetAggregations = Record<string, ScopedAggregationQuery>;

interface UseOwnFacetAggregationsOptions {
  configs: FilterConfig[];
  /** The filters applied to the search. */
  filters: SelectedFilterType;
  params: Omit<ScopedAggregationParams, 'extra_filter'>;
  enabled: boolean;
}

/**
 * For each filter with a selection, runs its category aggregation without
 * that filter's own selections; every other selection still applies (see
 * `getFiltersExcludingFacet`). Pass the result to `useFilterQueries` as
 * `facetAggregations`.
 *
 * Unselected filters get no query: with nothing to leave out, their category
 * aggregation already gives the same counts.
 *
 * The queries share the scoped hooks' query keys, so selecting a filter's
 * first value reuses the response it was already showing, and a chart of the
 * same filter shares the cache entry.
 */
export const useOwnFacetAggregations = ({
  configs,
  filters,
  params,
  enabled,
}: UseOwnFacetAggregationsOptions): OwnFacetAggregations => {
  const { q, use_ai_search, advancedSearch } = params;

  const entries = useMemo(
    () =>
      configs.flatMap(config => {
        if (
          !hasOwnFacetCounts(config) ||
          !hasFacetSelection(filters, config.property)
        ) {
          return [];
        }
        const options = getScopedAggregationQueryOptions(config.category, {
          q,
          use_ai_search,
          advancedSearch,
          extra_filter:
            queryFilterObject2String(
              getFiltersExcludingFacet(filters, config.property),
            ) || '',
        });
        return options ? [{ id: config.id, options }] : [];
      }),
    [configs, filters, q, use_ai_search, advancedSearch],
  );

  // `useQueries` structurally shares the combined result, so it keeps its
  // identity until a query's data or status changes.
  const combine = useCallback(
    (results: UseQueryResult<FetchSearchResultsResponse | undefined>[]) =>
      Object.fromEntries(
        entries.map(({ id }, index) => {
          const { data, isPending, isFetching, error } = results[index];
          return [id, { data, isPending, isFetching, error }];
        }),
      ) as OwnFacetAggregations,
    [entries],
  );

  return useQueries({
    queries: entries.map(({ options }) => ({ ...options, enabled })),
    combine,
  });
};
