import { Accordion, Box, Text } from '@chakra-ui/react';
import { useRouter } from 'next/router';
import React, { useCallback, useMemo, useState } from 'react';
import { formatText } from 'src/components/rich-text';
import {
  SHOW_FILTER_SELECTION_CONTROLS,
  SHOW_FILTER_SELECTION_TAG_OPTION,
} from 'src/utils/feature-flags';
import FILTERS_COPY from 'src/views/search/components/filters/filters-copy.json';
import { APPLY_DEFAULT_DATE_PARAM } from 'src/views/search/config/defaultQuery';
import { useSearchResultsFetchedContext } from 'src/views/search/context/search-results-fetched-context';
import { useLocalStorage } from 'usehooks-ts';

import { usePaginationContext } from '../../../context/pagination-context';
import { useSearchQueryFromURL } from '../../../hooks/useSearchQueryFromURL';
import { updateRoute } from '../../../utils/update-route';
import { FILTER_CONFIGS } from '../config';
import { useFilterQueries } from '../hooks/useFilterQueries';
import { useOwnFacetAggregations } from '../hooks/useOwnFacetAggregations';
import { useScopedAggregations } from '../hooks/useScopedAggregations';
import {
  FilterCategory,
  FilterSelectionStyle,
  SelectedFilterType,
} from '../types';
import { addBaselineTerms, getBaselineFilters } from '../utils/baseline-terms';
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
import { FiltersSelectionStyleSwitch } from './selection-style-switch';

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
    const [selectionStyle, setSelectionStyle] =
      useLocalStorage<FilterSelectionStyle>(
        'search-filters-selection-style',
        'text',
        // Read after mount, so the prerendered HTML matches the first render.
        { initializeWithValue: false },
      );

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

    // The same search without the selections made in the panel. It lists
    // every term each filter offers, so a term the selections rule out stays
    // in the list with a count of 0 instead of disappearing.
    const baselineAggParams = useMemo(
      () => ({
        ...filtersAggParams,
        extra_filter:
          queryFilterObject2String(
            getBaselineFilters(queryParams.filters || {}),
          ) || '',
      }),
      [filtersAggParams, queryParams.filters],
    );

    // The four scoped aggregations cover every filter category, so the
    // unscoped all-facet aggregation is disabled below.
    const scopedAggregations = useScopedAggregations(filtersAggParams, {
      enabled: router.isReady,
    });
    const baselineScopedAggregations = useScopedAggregations(
      baselineAggParams,
      { enabled: router.isReady },
    );

    // Multi-select faceting: a selected filter is counted as if nothing in it
    // were selected (other filters still apply), so its unselected values keep
    // their counts and can be added to the selection.
    const ownFacetAggregations = useOwnFacetAggregations({
      configs: visibleFiltersList,
      filters: queryParams.filters || {},
      params: filtersAggParams,
      enabled: router.isReady,
    });

    const filtersAggQuery = useFilterQueries({
      configs: visibleFiltersList,
      enabled: isFiltersFetchEnabled,
      enableMainAggregation: false,
      params: filtersAggParams,
      ...scopedAggregations,
      facetAggregations: ownFacetAggregations,
    });

    const baselineAggQuery = useFilterQueries({
      configs: visibleFiltersList,
      enabled: isFiltersFetchEnabled,
      enableMainAggregation: false,
      params: baselineAggParams,
      ...baselineScopedAggregations,
    });

    // A failed baseline only means terms that don't match go unlisted, so its
    // error is not shown.
    const { error } = filtersAggQuery;
    const results = useMemo(
      () =>
        addBaselineTerms(
          visibleFiltersList,
          filtersAggQuery.results,
          baselineAggQuery.results,
        ),
      [visibleFiltersList, filtersAggQuery.results, baselineAggQuery.results],
    );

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

        // "Specified"/"Unspecified" selection rules (see
        // sanitizeExistsFilterValues).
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
        controls={
          SHOW_FILTER_SELECTION_CONTROLS &&
          SHOW_FILTER_SELECTION_TAG_OPTION && (
            <FiltersSelectionStyleSwitch
              value={selectionStyle}
              onChange={setSelectionStyle}
              colorPalette={colorPalette}
            />
          )
        }
        removeAllFilters={() => {
          resetPagination();
          removeAllFilters();
        }}
      >
        <Accordion.Root
          multiple
          defaultValue={categoryAccordionDefaultIndex}
          background='white'
        >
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
                            colorPalette={colorPalette}
                            selectionStyle={selectionStyle}
                            // The date range is one selection, whatever its
                            // stored values (start, end, no-date option).
                            selectedCount={
                              id === 'date'
                                ? Math.min(selected.length, 1)
                                : selected.length
                            }
                            onClear={() => handleSelectedFilters([], property)}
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
