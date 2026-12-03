import { Box, Button, Flex } from '@chakra-ui/react';
import { omit } from 'lodash';
import React, { useMemo } from 'react';
import { Alert } from 'src/components/alert';
import { SearchQueryParams } from 'src/views/search/types';

import { FILTER_CONFIGS } from '../../config';
import FILTERS_COPY from '../../filters-copy.json';
import {
  useFilterQueries,
  UseFilterQueriesResult,
} from '../../hooks/useFilterQueries';
import { FilterResults } from '../../types';
import {
  queryFilterObject2String,
  queryFilterString2Object,
} from '../../utils/query-string';
import { DateControls } from './components/date-controls';
import { HistogramSection } from './components/histogram-section';
import { useDateFilterData } from './hooks/useDateFilterData';
import { DateRange } from './hooks/useDateRangeContext';

interface DateFilterProps {
  colorPalette: string;
  queryParams: SearchQueryParams;
  selectedDates: string[];
  handleSelectedFilter: (dates: string[]) => void;
  resetFilter: () => void;
  showHistogram?: boolean;
  showDateControls?: boolean;
  enabled: boolean;
  updatedAggregateQueryData: UseFilterQueriesResult;
  initialAggregateQueryData?: UseFilterQueriesResult;
}

/**
 * Prepares query parameters by removing the date filter to
 * ensures all possible results are available for the histogram display.
 */
export const prepareInitialParams = (queryParams: SearchQueryParams) => {
  const filtersObject = queryParams.extra_filter
    ? queryFilterString2Object(queryParams.extra_filter)
    : {};

  const filtersWithoutDateFilter = omit(filtersObject, ['date']);

  return {
    q: queryParams.q || '',
    extra_filter: queryFilterObject2String(filtersWithoutDateFilter) || '',
    use_ai_search: queryParams?.use_ai_search ?? 'false',
  };
};

export const DATE_FILTER_CONFIG = FILTER_CONFIGS.filter(
  facet => facet.property === 'date',
);

const DateFilterContent: React.FC<
  DateFilterProps & {
    results?: FilterResults;
    initialResults?: FilterResults;
    error: Error | null;
    loading: boolean;
    isUpdating: boolean;
  }
> = ({
  colorPalette,
  results,
  initialResults,
  error,
  loading,
  isUpdating,
  selectedDates,
  handleSelectedFilter,
  resetFilter,
  showHistogram = true,
  showDateControls = true,
}) => {
  const { selectedData, resourcesWithNoDate, hasAnyDateData } =
    useDateFilterData(
      results,
      initialResults,
      DATE_FILTER_CONFIG[0].id,
      handleSelectedFilter,
    );

  if (error) {
    return (
      <Alert
        title={FILTERS_COPY.sidebar.error.title}
        status='error'
        role='alert'
        collapsible={false}
      >
        <Flex justifyContent='center' mt={2}>
          <Button
            colorPalette='red'
            size='xs'
            onClick={e => {
              e.preventDefault();
              window.location.reload();
            }}
          >
            {FILTERS_COPY.sidebar.error.reload}
          </Button>
        </Flex>
      </Alert>
    );
  }

  return (
    <Box w='100%' h='100%'>
      {showHistogram && (
        <HistogramSection
          data={selectedData || []}
          hasData={hasAnyDateData}
          loading={loading}
          isUpdating={isUpdating}
          onDateSelect={handleSelectedFilter}
        />
      )}

      {showDateControls && (
        <DateControls
          colorPalette={colorPalette}
          selectedDates={selectedDates}
          resourcesWithNoDate={resourcesWithNoDate}
          onDateSelect={handleSelectedFilter}
          onResetFilter={resetFilter}
        />
      )}
    </Box>
  );
};

/**
 * DateFilter Component
 *
 * Provides date-based filtering with histogram visualization and calendar
 * controls.
 */
export const DateFilter: React.FC<DateFilterProps> = props => {
  const {
    queryParams,
    selectedDates,
    updatedAggregateQueryData,
    initialAggregateQueryData,
  } = props;
  // Prepare params without date filter for initial data
  const initialParams = useMemo(
    () => prepareInitialParams(queryParams),
    [queryParams],
  );

  // Build aggregation params for initial query (without date filter);
  // separate API call used only when initialAggregateQueryData is not provided.
  const initialAggParams = useMemo(
    () => ({
      ...initialParams,
      hist: 'date',
    }),
    [initialParams],
  );

  // Initial data (without date filter): only fetched when the caller has not
  // supplied initialAggregateQueryData (i.e., filters sidebar usage).
  //
  // The single config here is the date histogram, which reads nothing but
  // `facets.date.missing` and `facets.hist_dates.terms`, so only the `date`
  // facet is requested.
  const initialAggQuery = useFilterQueries({
    configs: DATE_FILTER_CONFIG,
    enabled: props.enabled && !initialAggregateQueryData,
    params: initialAggParams,
    mainAggregationFacets: 'date',
  });

  // Use caller-supplied initial data when available, otherwise fall back to the
  // internally-fetched query. This allows DateHistogram to pass in a
  // sharedDataset-scoped response so that background and foreground bar heights
  // use the same record-type scoping.
  const resolvedInitialAggQuery = initialAggregateQueryData ?? initialAggQuery;

  const initialResults = useMemo(
    () => resolvedInitialAggQuery?.results,
    [resolvedInitialAggQuery?.results],
  );
  const updatedResults = useMemo(
    () => updatedAggregateQueryData?.results,
    [updatedAggregateQueryData?.results],
  );
  const initialLoading = resolvedInitialAggQuery?.loading;
  const loading = updatedAggregateQueryData?.loading;
  const isUpdating =
    (!loading && updatedAggregateQueryData?.isUpdating) || false;
  const error = (updatedAggregateQueryData?.error as Error) || null;

  return (
    <DateRange
      data={initialResults?.date?.terms || []}
      loading={initialLoading}
      selectedDates={selectedDates}
      colorPalette='secondary'
    >
      <DateFilterContent
        results={updatedResults}
        initialResults={initialResults}
        error={error}
        loading={loading || initialLoading}
        isUpdating={isUpdating}
        {...props}
      />
    </DateRange>
  );
};
