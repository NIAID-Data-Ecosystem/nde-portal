import { Box, Flex, VStack } from '@chakra-ui/react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPageSeoConfig, PageContainer } from 'src/components/page-container';
import { SearchBarSection } from 'src/components/page-container/components/search/search-bar-section';
import { fetchSearchResults } from 'src/utils/api';
import { FetchSearchResultsResponse } from 'src/utils/api/types';
import { SHOW_AI_ASSISTED_SEARCH } from 'src/utils/feature-flags';
import { OntologyBrowserPopup } from 'src/views/ontology-browser/components/popup';
import { SavedDataErrorToast } from 'src/views/saved/components/saved-data-error-toast';
import { FILTER_CONFIGS, Filters } from 'src/views/search/components/filters';
import { FilterTags } from 'src/views/search/components/filters/components/tag';
import {
  SelectedFilterType,
  SelectedFilterValueType,
} from 'src/views/search/components/filters/types';
import {
  queryFilterObject2String,
  queryFilterString2Object,
  sanitizeExistsFilterValues,
} from 'src/views/search/components/filters/utils/query-string';
import {
  getFacetSelection,
  updateFacetSelection,
} from 'src/views/search/components/filters/utils/query-string';
import { SearchResultsHeader } from 'src/views/search/components/search-results-header';
import { SearchResultsController } from 'src/views/search/components/search-results-tabs-controller';
import SummaryGrid from 'src/views/search/components/summary';
import { useActiveVizIds } from 'src/views/search/components/summary/hooks/useActiveVizIds';
import {
  APPLY_DEFAULT_DATE_PARAM,
  defaultQuery,
  defaultSelectedFilters,
  shouldApplyDefaultDate,
} from 'src/views/search/config/defaultQuery';
import { normalizeFilterAliases } from 'src/views/search/config/filter-aliases';
import { tabs } from 'src/views/search/config/tabs';
import { PaginationProvider } from 'src/views/search/context/pagination-context';
import { SearchResultsFetchedProvider } from 'src/views/search/context/search-results-fetched-context';
import { SearchTabsProvider } from 'src/views/search/context/search-tabs-context';
import { useSearchQueryFromURL } from 'src/views/search/hooks/useSearchQueryFromURL';
import { TabType } from 'src/views/search/types';
import { updateRoute } from 'src/views/search/utils/update-route';

const DEFAULT_ACTIVE_VIZ_IDS = [
  'date',
  'includedInDataCatalog',
  'healthCondition.name.raw',
];

// Default filters list.
const defaultFilters = FILTER_CONFIGS.reduce(
  (r, { property }) => ({ ...r, [property]: [] }),
  {},
);
//  This page renders the search results from the search bar.
const Search: NextPage<{
  initialData: FetchSearchResultsResponse;
}> = ({ initialData }) => {
  const router = useRouter();
  const hasInitialized = useRef(false);

  const { activeVizIds, toggleViz, isVizActive } = useActiveVizIds(
    DEFAULT_ACTIVE_VIZ_IDS,
  );

  const queryParams = useSearchQueryFromURL();

  const selectedFilters: SelectedFilterType = useMemo(() => {
    const queryFilters = router.query.filters;
    const filterString = Array.isArray(queryFilters)
      ? queryFilters.join('')
      : queryFilters || '';
    return normalizeFilterAliases(queryFilterString2Object(filterString) || {});
  }, [router.query.filters]);

  // Currently applied filters
  const appliedFilters = useMemo(
    () =>
      Object.entries(selectedFilters).filter(
        ([_, filters]) => filters.length > 0,
      ),
    [selectedFilters],
  );

  /*** Router handlers ***/
  // Update the route to reflect changes on page without re-render.
  const handleRouteUpdate = useCallback(
    (update: Record<string, any>) => {
      router.push({ query: { ...router.query, ...update } }, undefined, {
        shallow: true,
      });
    },
    [router],
  );

  // Clear all filters, including the default date range. Setting
  // `applyDefaultDate=false` keeps the cleared state sticky so the default
  // range isn't re-seeded on the next render/reload.
  const removeAllFilters = useCallback(() => {
    return handleRouteUpdate({
      from: defaultQuery.from,
      filters: defaultFilters,
      [APPLY_DEFAULT_DATE_PARAM]: 'false',
    });
  }, [handleRouteUpdate]);

  // Set the initial tab based on the router query
  const [initialTab, setInitialTab] = useState<TabType['id'] | null>(null);

  useEffect(() => {
    if (!router.isReady) return;

    const defaultTab = tabs.find(t => t.isDefault)?.id || tabs[0].id;
    const tabParamId = router.query.tab as string;
    const tab = tabs.find(t => t.id === tabParamId);
    setInitialTab(tab?.id || defaultTab);
  }, [router]);

  const handleUpdate = useCallback(
    (update: {}) => {
      return updateRoute(router, update);
    },
    [router],
  );

  const handleSelectedFilters = useCallback(
    (values: SelectedFilterValueType[], facet: string) => {
      // Merge + de-dupe
      // Normalize _exists_ filters into object form
      // const normalizedValues = mergedValues.map(value =>
      //   value === '_exists_' || value === '-_exists_'
      //     ? { [value]: [facet] }
      //     : value,
      // );

      const prevValues = getFacetSelection(selectedFilters, facet);

      // "Specified"/"Unspecified" selection rules (see
      // sanitizeExistsFilterValues).
      const sanitizedValues = sanitizeExistsFilterValues(values, prevValues);

      // Facets inside an `_or` group are updated within the group rather than
      // AND-ed alongside it.
      const updatedFilterString = queryFilterObject2String(
        updateFacetSelection(selectedFilters, facet, sanitizedValues),
      );

      handleUpdate({
        from: 1,
        filters: updatedFilterString,
        // Touching the date filter makes the date value authoritative. Opt out
        // of the default range when cleared to empty; drop the param when a real
        // value remains (the value itself already suppresses the default).
        ...(facet === 'date'
          ? {
              [APPLY_DEFAULT_DATE_PARAM]:
                sanitizedValues.length > 0 ? undefined : 'false',
            }
          : {}),
      });
    },
    [selectedFilters, handleUpdate],
  );

  // Apply default date filter on first load only — but not when the user has
  // opted out (`applyDefaultDate=false`) or already has a date filter applied.
  useEffect(() => {
    if (!router.isReady) return;

    if (
      shouldApplyDefaultDate(router.query.applyDefaultDate, selectedFilters)
    ) {
      handleRouteUpdate({
        filters: queryFilterObject2String({
          ...defaultSelectedFilters,
          ...selectedFilters,
        }),
      });
    }

    hasInitialized.current = true;
  }, [
    handleRouteUpdate,
    router.isReady,
    router.query.applyDefaultDate,
    selectedFilters,
  ]);

  // Validate and cap date filter at current year if it exceeds (runtime validation)
  useEffect(() => {
    if (!router.isReady || !hasInitialized.current) return;

    const hasDateFilter =
      selectedFilters.date && selectedFilters.date.length > 0;
    if (!hasDateFilter) return;

    const [start, end] = selectedFilters.date;
    if (!end || typeof end !== 'string') return;

    const endYear = parseInt(end.slice(0, 4), 10);
    const currentYear = new Date().getFullYear();

    if (endYear <= currentYear) return;

    handleUpdate({
      filters: queryFilterObject2String({
        ...selectedFilters,
        date: [start, `${currentYear}-12-31`],
      }),
    });
  }, [router.isReady, selectedFilters, handleUpdate]);

  // If the initial tab is not set, return a loading state.
  if (!initialTab) {
    return null;
  }
  return (
    <PageContainer
      meta={getPageSeoConfig('/search')}
      px={0}
      py={0}
      searchBar={<SearchBarSection />}
    >
      <SearchTabsProvider initialTab={initialTab}>
        <PaginationProvider>
          <SearchResultsFetchedProvider>
            <Flex bg='bg.alt'>
              <Flex
                id='search-page-filters-sidebar'
                bg='#fff'
                borderRight='0.5px solid'
                borderRightColor='gray.200'
                flex={{ base: 0, lg: 1 }}
                minW={{ base: 'unset', lg: '380px' }}
                maxW={{ base: 'unset', lg: '450px' }}
              >
                {/* Filters sidebar */}
                <Filters
                  colorPalette='secondary'
                  selectedFilters={selectedFilters}
                  disabled={appliedFilters.length === 0}
                  removeAllFilters={removeAllFilters}
                  onToggleViz={toggleViz}
                  isVizActive={isVizActive}
                />
              </Flex>
              <Box flex={3} minWidth={0} maxWidth='2000px'>
                <VStack
                  alignItems='flex-start'
                  p={4}
                  bg='#fff'
                  borderBottom='1px solid'
                  borderRight='1px solid'
                  borderColor='gray.100'
                  gap={2}
                >
                  <SavedDataErrorToast />
                  <Flex flex={1} flexDirection='column' width='100%'>
                    <Flex flex={1} justifyContent='flex-end'>
                      <OntologyBrowserPopup
                        querystring={
                          queryParams.q === '__all__' ? '' : queryParams.q
                        }
                        selectedFilters={selectedFilters}
                      />
                    </Flex>
                    {/* Heading: Showing results for... */}
                    <SearchResultsHeader
                      querystring={queryParams.q}
                      selectedFilters={selectedFilters}
                      showAIBanner={
                        SHOW_AI_ASSISTED_SEARCH &&
                        router.query.use_ai_search === 'true'
                      }
                    />
                  </Flex>

                  {/* Filter tags : Tags with the names of the currently selected filters */}
                  {Object.values(selectedFilters).length > 0 && (
                    <FilterTags
                      filtersConfig={FILTER_CONFIGS}
                      selectedFilters={selectedFilters}
                      handleRouteUpdate={handleRouteUpdate}
                      removeAllFilters={removeAllFilters}
                    />
                  )}
                </VStack>
                <SummaryGrid
                  searchParams={{
                    ...queryParams,
                    from: 0,
                    size: 0,
                    sort: '',
                  }}
                  onFilterUpdate={(values, facet) => {
                    handleSelectedFilters(values, facet);
                  }}
                  activeVizIds={activeVizIds}
                  removeActiveVizId={toggleViz}
                  configs={FILTER_CONFIGS}
                  selectedFilters={selectedFilters}
                />
                {/* Search Results */}
                <SearchResultsController initialData={initialData} />
              </Box>
            </Flex>
          </SearchResultsFetchedProvider>
        </PaginationProvider>
      </SearchTabsProvider>
    </PageContainer>
  );
};

export async function getStaticProps() {
  try {
    const defaultParams = {
      q: defaultQuery.q,
      extra_filter: '',
      size: `${defaultQuery.size}`,
      from: `${defaultQuery.from}`,
      sort: defaultQuery.sort,
    };
    const data = await fetchSearchResults({
      ...defaultParams,
      facets: '@type',
      facet_size: 100,
      sort: '',
      show_meta: true,
      fields: [
        '_meta',
        '@type',
        'alternateName',
        'author',
        'creator',
        'conditionsOfAccess',
        'date',
        'description',
        'doi',
        'funding',
        'healthCondition',
        'includedInDataCatalog',
        'infectiousAgent',
        'isAccessibleForFree',
        'license',
        'measurementTechnique',
        'name',
        'sdPublisher',
        'species',
        'url',
        'usageInfo',
        'variableMeasured',
      ],
    });
    return {
      props: {
        initialData: {
          results: data?.results || [],
          total: data?.total || 0,
          facets: data?.facets || {},
        },
      },
    };
  } catch (err) {
    return {
      props: {
        data: null,
        error: { message: 'Error retrieving data' },
      },
    };
  }
}

export default Search;
