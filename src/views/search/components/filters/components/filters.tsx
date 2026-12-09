import { Accordion, Box, Text } from '@chakra-ui/react';
import { useRouter } from 'next/router';
import React, { useCallback, useMemo, useState } from 'react';
import { formatText } from 'src/components/rich-text';
import { APPLY_DEFAULT_DATE_PARAM } from 'src/views/search/config/defaultQuery';
import { useSearchResultsFetchedContext } from 'src/views/search/context/search-results-fetched-context';
import { useBioSampleAggregation } from 'src/views/search/hooks/useBioSampleAggregation';
import { useComputationalToolAggregation } from 'src/views/search/hooks/useComputationalToolAggregation';
import { useDataCollectionAggregation } from 'src/views/search/hooks/useDataCollectionAggregation';
import { useSharedDatasetAggregation } from 'src/views/search/hooks/useSharedDatasetAggregation';

import { usePaginationContext } from '../../../context/pagination-context';
import { useSearchQueryFromURL } from '../../../hooks/useSearchQueryFromURL';
import { updateRoute } from '../../../utils/update-route';
import { FILTER_CONFIGS, getFacetPropertiesForCategory } from '../config';
import FILTERS_COPY from '../filters-copy.json';
import { useFilterQueries } from '../hooks/useFilterQueries';
import { FilterCategory, SelectedFilterType } from '../types';
import {
  getFacetSelection,
  queryFilterObject2String,
  sanitizeExistsFilterValues,
  updateFacetSelection,
} from '../utils/query-string';
import { FiltersContainer } from './container';
import { DateFilter } from './date-filter';
import { FiltersList } from './list';
import { FiltersSection } from './section';

interface FiltersProps {
  colorPalette?: string;
  disabled?: boolean;
  selectedFilters: SelectedFilterType;
  removeAllFilters: () => void;
  onToggleViz?: (filterId: string) => void;
  isVizActive?: (filterId: string) => boolean;
}

export const Filters = React.memo(
  ({
    colorPalette = 'primary',
    disabled,
    selectedFilters,
    removeAllFilters,
    onToggleViz,
    isVizActive,
  }: FiltersProps) => {
    const router = useRouter();
    const queryParams = useSearchQueryFromURL();
    const { resetPagination } = usePaginationContext();
    const filterIds = FILTER_CONFIGS.map(config => config.id);
    const [userSelectedFilters, setUserSelectedFilters] =
      useState<string[]>(filterIds);
    const { isFiltersFetchEnabled } = useSearchResultsFetchedContext();

    const visibleFiltersList = useMemo(
      () =>
        FILTER_CONFIGS.filter(filterConfig => {
          // Show filter if it's in the list of visible ids (i.e. the user hasn't hidden it)
          const userHasSelectedToShow = userSelectedFilters.includes(
            filterConfig.id,
          );

          return userHasSelectedToShow;
        }),
      [userSelectedFilters],
    );

    // Build the extra_filter query param string based on selected filters.
    // This is passed into each scoped aggregation hook so that user-selected
    // filters are always respected on top of the type-scoping constraints.
    const filtersAggParams = useMemo(() => {
      return {
        q: queryParams.q,
        extra_filter: queryFilterObject2String(queryParams.filters || {}) || '',
        use_ai_search: queryParams.use_ai_search ?? 'false',
        advancedSearch: queryParams.advancedSearch,
      };
    }, [
      queryParams.q,
      queryParams.filters,
      queryParams.use_ai_search,
      queryParams.advancedSearch,
    ]);

    // Sample filters: @type:Sample AND additionalType:"BioSample"
    // Passes extra_filter so counts respect the user's selected filters,
    // consistent with the Shared/Dataset and Computational Tool hooks.
    const bioSampleAgg = useBioSampleAggregation(
      {
        q: queryParams.q,
        use_ai_search: queryParams.use_ai_search ?? 'false',
        advancedSearch: queryParams.advancedSearch,
        extra_filter: filtersAggParams.extra_filter,
      },
      { enabled: router.isReady },
    );

    // Computational Tool filters: @type:ComputationalTool
    // User-selected filters are passed via extra_filter so the counts stay
    // consistent with what the user has already narrowed down.
    const computationalToolAgg = useComputationalToolAggregation(
      {
        q: queryParams.q,
        use_ai_search: queryParams.use_ai_search ?? 'false',
        advancedSearch: queryParams.advancedSearch,
        extra_filter: filtersAggParams.extra_filter,
      },
      { enabled: router.isReady },
    );

    // Shared/Dataset filters: all types except non-BioSample Sample records
    const sharedDatasetAgg = useSharedDatasetAggregation(
      {
        q: queryParams.q,
        use_ai_search: queryParams.use_ai_search ?? 'false',
        advancedSearch: queryParams.advancedSearch,
        extra_filter: filtersAggParams.extra_filter,
      },
      { enabled: router.isReady },
    );

    // Data Collection filters: @type:DataCollection.
    // The category currently has no filters of its own — Content Type covers
    // DataCollection records from the Shared/Dataset section — so skip the
    // request rather than send one with no `facets` param.
    const dataCollectionAgg = useDataCollectionAggregation(
      {
        q: queryParams.q,
        use_ai_search: queryParams.use_ai_search ?? 'false',
        advancedSearch: queryParams.advancedSearch,
        extra_filter: filtersAggParams.extra_filter,
      },
      {
        enabled:
          router.isReady &&
          getFacetPropertiesForCategory('dataCollection') !== '',
      },
    );

    // Use simplified filter queries hook.
    // The four scoped aggregations above cover every filter category, so the
    // unscoped all-facet aggregation is disabled here.
    const filtersAggQuery = useFilterQueries({
      configs: visibleFiltersList,
      enabled: isFiltersFetchEnabled,
      enableMainAggregation: false,
      params: filtersAggParams,
      bioSampleAggregation: bioSampleAgg,
      computationalToolAggregation: computationalToolAgg,
      sharedDatasetAggregation: sharedDatasetAgg,
      dataCollectionAggregation: dataCollectionAgg,
    });

    const { results, error } = filtersAggQuery;

    const groupedFilters = useMemo(() => {
      return visibleFiltersList.reduce((groups, config) => {
        if (!groups[config.category]) {
          groups[config.category] = [];
        }
        groups[config.category].push(config);
        return groups;
      }, {} as Record<string, typeof visibleFiltersList>);
    }, [visibleFiltersList]);

    const groupedCategories = useMemo(
      () =>
        // Keys are each config's `category` id.
        Object.entries(groupedFilters) as [
          FilterCategory,
          typeof visibleFiltersList,
        ][],
      [groupedFilters],
    );

    const categoryAccordionDefaultIndex = useMemo(() => {
      if (groupedCategories.length === 0) {
        return [] as string[];
      }

      const categoriesWithActiveFilters = new Set(
        groupedCategories
          .map(([_, filters], index) => {
            const hasSelection = filters.some(
              filterConfig =>
                getFacetSelection(selectedFilters, filterConfig.property)
                  .length > 0,
            );
            return hasSelection ? `item-${index}` : '';
          })
          .filter(idx => idx !== ''),
      );

      if (categoriesWithActiveFilters.size === 0) {
        return ['item-0'];
      }

      return Array.from(categoriesWithActiveFilters).sort();
    }, [groupedCategories, selectedFilters]);

    const handleUpdate = useCallback(
      (update: {}) => {
        resetPagination();
        return updateRoute(router, update);
      },
      [resetPagination, router],
    );

    const handleSelectedFilters = useCallback(
      (values: string[], facet: string) => {
        // Normalize the facet's previous selection to plain strings, mirroring
        // how `selected` is derived for each filter section below.
        const prevValues = getFacetSelection(selectedFilters, facet).map(
          value => (typeof value === 'object' ? Object.keys(value)[0] : value),
        );

        // Checking "Any"/"No" clears everything else for this facet.
        const sanitizedValues = sanitizeExistsFilterValues(values, prevValues);

        const updatedValues = sanitizedValues.map(value => {
          // return object with inverted facet + key for exists values
          if (value === '-_exists_' || value === '_exists_') {
            return { [value]: [facet] };
          }
          return value;
        });
        // Facets inside an `_or` group (e.g. a source's catalog names) are
        // updated within the group rather than AND-ed alongside it.
        let updatedFilterString = queryFilterObject2String(
          updateFacetSelection(selectedFilters, facet, updatedValues),
        );
        handleUpdate({
          from: 1,
          filters: updatedFilterString,
          // Touching the date filter makes the date value authoritative. The
          // reset button passes an empty value → opt out of the default range;
          // a real value drops the param (the value already suppresses it).
          ...(facet === 'date'
            ? {
                [APPLY_DEFAULT_DATE_PARAM]:
                  updatedValues.length > 0 ? undefined : 'false',
              }
            : {}),
        });
      },
      [selectedFilters, handleUpdate],
    );

    const getFilterIndicesForOpenState = useCallback(
      (filtersInCategory: typeof visibleFiltersList) => {
        return filtersInCategory
          .map((config, index) =>
            getFacetSelection(selectedFilters, config.property).length > 0
              ? `item-${index}`
              : -1,
          )
          .filter(index => index !== -1);
      },
      [selectedFilters],
    );

    // Determine visibility based on route
    // On search page: show both histogram and controls when visual summary is enabled
    // On visual-summary page: show only controls (histogram is in the grid)
    const showDateControls = true; // Always show controls in filters
    return (
      <FiltersContainer
        title={FILTERS_COPY.sidebar.title}
        error={error}
        filtersList={FILTER_CONFIGS}
        disabled={disabled}
        onVisibleFiltersChange={setUserSelectedFilters}
        removeAllFilters={() => {
          resetPagination();
          removeAllFilters();
        }}
      >
        <Accordion.Root multiple defaultValue={categoryAccordionDefaultIndex}>
          {groupedCategories.map(([category, filtersInCategory], idx) => {
            return (
              <Accordion.Item
                key={category}
                border='none'
                value={`item-${idx}`}
              >
                <h2>
                  <Accordion.ItemTrigger
                    px={4}
                    py={{ base: 3, md: 2 }}
                    bg='gray.50'
                    borderBottom='1px solid'
                    borderBottomColor='gray.100'
                    _hover={{ bg: 'gray.100' }}
                  >
                    <Box flex='1' textAlign='left'>
                      <Text
                        fontSize='sm'
                        fontWeight='semibold'
                        color='gray.600'
                      >
                        {FILTERS_COPY.categories[category]}
                      </Text>
                    </Box>

                    <Accordion.ItemIndicator />
                  </Accordion.ItemTrigger>
                </h2>
                <Accordion.ItemContent px={2} py={1} bg='blackAlpha.50'>
                  <Accordion.ItemBody>
                    <Accordion.Root
                      multiple
                      defaultValue={getFilterIndicesForOpenState(
                        filtersInCategory,
                      )}
                    >
                      {filtersInCategory.map((filterConfig, idx) => {
                        const { id, name, property, description } =
                          filterConfig;
                        // Includes values held in an `_or` group so they show as
                        // checked too.
                        const selected = getFacetSelection(
                          selectedFilters,
                          property,
                        ).map(filter => {
                          if (typeof filter === 'object') {
                            return Object.keys(filter)[0];
                          }
                          return filter;
                        });

                        return (
                          <FiltersSection
                            id={`item-${idx}`}
                            key={id}
                            name={name}
                            description={description}
                            filterId={filterConfig.chart ? id : undefined}
                            isVizActive={
                              filterConfig.chart && isVizActive
                                ? isVizActive(id)
                                : false
                            }
                            onToggleViz={onToggleViz}
                          >
                            {id === 'date' ? (
                              <DateFilter
                                colorPalette={colorPalette}
                                handleSelectedFilter={values =>
                                  handleSelectedFilters(values, property)
                                }
                                resetFilter={() =>
                                  handleSelectedFilters([], property)
                                }
                                selectedDates={selected || []}
                                updatedAggregateQueryData={filtersAggQuery}
                                queryParams={filtersAggParams}
                                showHistogram={false}
                                showDateControls={showDateControls}
                                enabled={isFiltersFetchEnabled}
                              />
                            ) : (
                              <FiltersList
                                config={filterConfig}
                                colorPalette={colorPalette}
                                searchPlaceholder={formatText(
                                  FILTERS_COPY.sidebar.searchPlaceholder,
                                  {
                                    name: name.toLowerCase(),
                                  },
                                )}
                                terms={results?.[id]?.terms || []}
                                selectedFilters={selected || []}
                                handleSelectedFilters={values =>
                                  handleSelectedFilters(values, property)
                                }
                                loading={results?.[id]?.loading ?? true}
                                // Per-filter state only
                                isUpdating={results?.[id]?.isUpdating}
                              />
                            )}
                          </FiltersSection>
                        );
                      })}
                    </Accordion.Root>
                  </Accordion.ItemBody>
                </Accordion.ItemContent>
              </Accordion.Item>
            );
          })}
        </Accordion.Root>
      </FiltersContainer>
    );
  },
);
