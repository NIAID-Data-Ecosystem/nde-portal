import { useBioSampleAggregation } from 'src/views/search/hooks/useBioSampleAggregation';
import { useComputationalToolAggregation } from 'src/views/search/hooks/useComputationalToolAggregation';
import { useDataCollectionAggregation } from 'src/views/search/hooks/useDataCollectionAggregation';
import { useSharedDatasetAggregation } from 'src/views/search/hooks/useSharedDatasetAggregation';

import { getFacetPropertiesForCategory } from '../config';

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
    enabled: enabled && getFacetPropertiesForCategory('Data Collection') !== '',
  });

  return {
    bioSampleAggregation,
    computationalToolAggregation,
    sharedDatasetAggregation,
    dataCollectionAggregation,
  };
};
