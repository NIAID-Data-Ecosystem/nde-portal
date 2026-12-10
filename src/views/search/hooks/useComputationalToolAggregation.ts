import {
  keepPreviousData,
  queryOptions,
  useQuery,
} from '@tanstack/react-query';
import { fetchSearchResults } from 'src/utils/api';
import { FetchSearchResultsResponse } from 'src/utils/api/types';
import { encodeString } from 'src/utils/querystring-helpers';

import { getFacetPropertiesForCategory } from '../components/filters/config';

export interface ComputationalToolAggregationParams {
  q: string;
  use_ai_search?: string;
  advancedSearch?: string;
  extra_filter?: string;
}

/**
 * The raw Elasticsearch filter string that scopes any query to ComputationalTool records.
 */
export const COMPUTATIONAL_TOOL_EXTRA_FILTER = '@type:ComputationalTool';

/**
 * Query options for `useComputationalToolAggregation`, exported so `useQueries`
 * can run any number of them under the hook's query key.
 */
export const getComputationalToolAggregationQueryOptions = (
  params: ComputationalToolAggregationParams,
) => {
  const {
    q,
    use_ai_search = 'false',
    advancedSearch,
    extra_filter = '',
  } = params;

  const encodedQ = advancedSearch === 'true' ? q : encodeString(q);

  // Combine the ComputationalTool type constraint with any active user filters.
  const combinedFilter = extra_filter
    ? `${extra_filter} AND ${COMPUTATIONAL_TOOL_EXTRA_FILTER}`
    : COMPUTATIONAL_TOOL_EXTRA_FILTER;

  return queryOptions<FetchSearchResultsResponse | undefined>({
    queryKey: [
      'computational-tool-aggregation',
      encodedQ,
      use_ai_search,
      advancedSearch,
      extra_filter,
    ],
    queryFn: () =>
      fetchSearchResults({
        q: encodedQ,
        extra_filter: combinedFilter,
        facets: getFacetPropertiesForCategory('computationalTool') || undefined,
        size: 0,
        facet_size: 1000,
        use_ai_search,
      }),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
  });
};

/**
 * Always-on aggregation hook scoped to @type:ComputationalTool.
 *
 * Used to drive Computational Tool filter facet counts so they reflect
 * only ComputationalTool records.
 *
 * Uses size=0 so no result documents are fetched (only facet data and the
 * total count are returned), keeping the request lightweight.
 *
 * Only requests the `computationalTool` category's facet properties.
 */
export const useComputationalToolAggregation = (
  params: ComputationalToolAggregationParams,
  options?: { enabled?: boolean },
) =>
  useQuery({
    ...getComputationalToolAggregationQueryOptions(params),
    enabled: options?.enabled ?? true,
  });
