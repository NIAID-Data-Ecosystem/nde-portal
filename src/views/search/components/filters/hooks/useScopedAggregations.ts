import { UseQueryOptions } from '@tanstack/react-query';
import { FetchSearchResultsResponse } from 'src/utils/api/types';
import {
  getBioSampleAggregationQueryOptions,
  useBioSampleAggregation,
} from 'src/views/search/hooks/useBioSampleAggregation';
import {
  getComputationalToolAggregationQueryOptions,
  useComputationalToolAggregation,
} from 'src/views/search/hooks/useComputationalToolAggregation';
import {
  getDataCollectionAggregationQueryOptions,
  useDataCollectionAggregation,
} from 'src/views/search/hooks/useDataCollectionAggregation';
import {
  getSharedDatasetAggregationQueryOptions,
  useSharedDatasetAggregation,
} from 'src/views/search/hooks/useSharedDatasetAggregation';

import { getFacetPropertiesForCategory } from '../config';
import { FilterCategory } from '../types';

export interface ScopedAggregationParams {
  q: string;
  /** Selected filters, applied on top of each category's type scoping. */
  extra_filter: string;
  use_ai_search: string;
  advancedSearch?: string;
}

/**
 * Runs the four type-scoped aggregations that supply the filter panel, one
 * for each filter category. The returned keys match the `useFilterQueries`
 * options, so the result can be spread into them.
 */
export const useScopedAggregations = (
  params: ScopedAggregationParams,
  { enabled }: { enabled: boolean },
) => {
  // Sample filters: @type:Sample AND additionalType:"BioSample"
  const bioSampleAggregation = useBioSampleAggregation(params, { enabled });

  // Computational Tool filters: @type:ComputationalTool
  const computationalToolAggregation = useComputationalToolAggregation(params, {
    enabled,
  });

  // Shared/Dataset filters: all types except non-BioSample Sample records
  const sharedDatasetAggregation = useSharedDatasetAggregation(params, {
    enabled,
  });

  // Data Collection filters: @type:DataCollection.
  // The category currently has no filters of its own — Content Type covers
  // DataCollection records from the Shared/Dataset section — so skip the
  // request rather than send one with no `facets` param.
  const dataCollectionAggregation = useDataCollectionAggregation(params, {
    enabled: enabled && getFacetPropertiesForCategory('dataCollection') !== '',
  });

  return {
    bioSampleAggregation,
    computationalToolAggregation,
    sharedDatasetAggregation,
    dataCollectionAggregation,
  };
};

export type ScopedAggregationQueryOptions = UseQueryOptions<
  FetchSearchResultsResponse | undefined
>;

/**
 * The query options `useScopedAggregations` uses for `category`'s scoped
 * aggregation, or `undefined` for a category without one (its filters read
 * the unscoped aggregation in `useFilterQueries`).
 */
export const getScopedAggregationQueryOptions = (
  category: FilterCategory,
  params: ScopedAggregationParams,
): ScopedAggregationQueryOptions | undefined => {
  switch (category) {
    case 'sample':
      return getBioSampleAggregationQueryOptions(params);
    case 'computationalTool':
      return getComputationalToolAggregationQueryOptions(params);
    case 'sharedDataset':
      return getSharedDatasetAggregationQueryOptions(params);
    case 'dataCollection':
      return getDataCollectionAggregationQueryOptions(params);
    default:
      return undefined;
  }
};
