import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from 'src/__tests__/utils/render';

import { Filters } from '../../components/filters';

const updateRoute = jest.fn();
const useFilterQueries = jest.fn();
const useOwnFacetAggregations = jest.fn();

let mockTagOption = true;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  SHOW_FILTER_METADATA_AVAILABILITY: true,
  SHOW_FILTER_SELECTION_CONTROLS: true,
  get SHOW_FILTER_SELECTION_TAG_OPTION() {
    return mockTagOption;
  },
}));

jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/search' }),
}));

jest.mock('../../hooks/useFilterQueries', () => ({
  useFilterQueries: (...args: any[]) => useFilterQueries(...args),
}));

jest.mock('../../hooks/useOwnFacetAggregations', () => ({
  useOwnFacetAggregations: (...args: any[]) => useOwnFacetAggregations(...args),
}));

jest.mock('src/views/search/utils/update-route', () => ({
  updateRoute: (...args: any[]) => updateRoute(...args),
}));

let mockQueryFilters: Record<string, any> = { topic: ['alpha'] };
// What the mocked list's checkbox group emits when "select-filter" is clicked.
let mockListSelection: string[] = ['_exists_'];

jest.mock('src/views/search/hooks/useSearchQueryFromURL', () => ({
  useSearchQueryFromURL: () => ({
    q: 'virus',
    use_ai_search: 'false',
    filters: mockQueryFilters,
  }),
}));

jest.mock('src/views/search/context/pagination-context', () => ({
  usePaginationContext: () => ({ resetPagination: jest.fn() }),
}));

jest.mock('src/views/search/context/search-tabs-context', () => ({
  useSearchTabsContext: () => ({ selectedTab: { id: 'd' } }),
}));

jest.mock('src/views/search/context/search-results-fetched-context', () => ({
  useSearchResultsFetchedContext: () => ({ isFiltersFetchEnabled: true }),
}));

jest.mock('src/views/search/config/defaultQuery', () => ({
  getDefaultDateRange: () => ['2020-01-01', '2021-12-31'],
  APPLY_DEFAULT_DATE_PARAM: 'applyDefaultDate',
}));

// Mock the four scoped aggregation hooks so they don't call useQuery
// (which requires a QueryClientProvider) in tests.
jest.mock('src/views/search/hooks/useBioSampleAggregation', () => ({
  useBioSampleAggregation: () => ({ data: undefined }),
}));

jest.mock('src/views/search/hooks/useComputationalToolAggregation', () => ({
  useComputationalToolAggregation: () => ({ data: undefined }),
}));

jest.mock('src/views/search/hooks/useSharedDatasetAggregation', () => ({
  useSharedDatasetAggregation: () => ({ data: undefined }),
}));

jest.mock('src/views/search/hooks/useDataCollectionAggregation', () => ({
  useDataCollectionAggregation: () => ({ data: undefined }),
}));

jest.mock('../../components/container', () => ({
  FiltersContainer: ({
    children,
    removeAllFilters,
    onVisibleFiltersChange,
    controls,
  }: any) => {
    React.useEffect(
      () => onVisibleFiltersChange?.(['date', 'includedInDataCatalog']),
      [onVisibleFiltersChange],
    );
    return (
      <div>
        <button onClick={removeAllFilters}>clear-all</button>
        {controls}
        {children}
      </div>
    );
  },
}));

jest.mock('../../components/section', () => ({
  FiltersSection: ({
    name,
    children,
    selectedCount,
    onClear,
    selectionStyle,
  }: any) => (
    <section>
      <h3>{name}</h3>
      <span>{`${name} selected: ${selectedCount}`}</span>
      <span>{`${name} style: ${selectionStyle}`}</span>
      <button onClick={onClear}>{`clear-${name}`}</button>
      {children}
    </section>
  ),
}));

jest.mock('../../components/list', () => ({
  FiltersList: ({ handleSelectedFilters, terms }: any) => (
    <>
      <button onClick={() => handleSelectedFilters(mockListSelection)}>
        select-filter
      </button>
      <ul>
        {terms.map((t: any) => (
          <li key={t.term}>{`${t.label}: ${t.count}`}</li>
        ))}
      </ul>
    </>
  ),
}));

jest.mock('../../components/date-filter', () => ({
  DateFilter: ({ handleSelectedFilter, resetFilter }: any) => (
    <>
      <button
        onClick={() => handleSelectedFilter(['2021-01-01', '2021-12-31'])}
      >
        select-date
      </button>
      <button onClick={resetFilter}>reset-date</button>
    </>
  ),
}));

describe('filters/components/filters', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
    mockTagOption = true;
    mockQueryFilters = { topic: ['alpha'] };
    mockListSelection = ['_exists_'];
    useOwnFacetAggregations.mockReturnValue({});
    useFilterQueries.mockReturnValue({
      results: {
        includedInDataCatalog: {
          terms: [{ term: 'repo', label: 'Repo', count: 1 }],
          loading: false,
          isUpdating: false,
        },
      },
      error: null,
      loading: false,
      isUpdating: false,
    });
  });

  it('renders visible filters and updates route when selecting standard filter', () => {
    render(
      <Filters
        selectedFilters={{}}
        removeAllFilters={jest.fn()}
        onToggleViz={jest.fn()}
        isVizActive={() => false}
      />,
    );

    fireEvent.click(screen.getByText('select-filter'));
    expect(updateRoute).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ from: 1 }),
    );
  });

  it('switches every filter to the tag style, and remembers it', async () => {
    render(<Filters selectedFilters={{}} removeAllFilters={jest.fn()} />);
    await act(async () => {});
    expect(screen.queryAllByText(/style: tag/)).toHaveLength(0);

    await act(async () => {
      fireEvent.click(screen.getByLabelText('Show selection count as tag'));
    });

    await waitFor(() =>
      expect(screen.queryAllByText(/style: text/)).toHaveLength(0),
    );
    expect(screen.getAllByText(/style: tag/).length).toBeGreaterThan(0);
    expect(window.localStorage.getItem('search-filters-selection-style')).toBe(
      '"tag"',
    );
  });

  it('hides the style switch without SHOW_FILTER_SELECTION_TAG_OPTION', () => {
    mockTagOption = false;
    render(<Filters selectedFilters={{}} removeAllFilters={jest.fn()} />);

    expect(
      screen.queryByLabelText('Show selection count as tag'),
    ).not.toBeInTheDocument();
  });

  it('routes date selection and clear-all action', () => {
    const removeAllFilters = jest.fn();
    render(
      <Filters
        selectedFilters={{ date: [] }}
        removeAllFilters={removeAllFilters}
      />,
    );

    fireEvent.click(screen.getByText('select-date'));
    fireEvent.click(screen.getByText('reset-date'));
    fireEvent.click(screen.getByText('clear-all'));
    expect(removeAllFilters).toHaveBeenCalled();
    expect(updateRoute).toHaveBeenCalled();
  });

  it('keeps terms the selection rules out, at a count of 0', () => {
    mockQueryFilters = {
      'includedInDataCatalog.name': ['ImmuneSpace'],
      _id: ['dde_123'],
    };
    const sourcesResult = (terms: any[]) => ({
      results: {
        includedInDataCatalog: { terms, loading: false, isUpdating: false },
      },
      error: null,
      loading: false,
      isUpdating: false,
    });
    // The baseline query drops the panel selection but keeps `_id`, which
    // can't be changed in the panel.
    useFilterQueries.mockImplementation(({ params }) =>
      params.extra_filter === '(_id:("dde_123"))'
        ? sourcesResult([
            { term: 'Zenodo', label: 'Zenodo', count: 900 },
            { term: 'ImmuneSpace', label: 'ImmuneSpace', count: 220 },
          ])
        : sourcesResult([
            { term: 'ImmuneSpace', label: 'ImmuneSpace', count: 220 },
          ]),
    );

    render(
      <Filters
        selectedFilters={mockQueryFilters}
        removeAllFilters={jest.fn()}
      />,
    );

    expect(screen.getByText('ImmuneSpace: 220')).toBeInTheDocument();
    expect(screen.getByText('Zenodo: 0')).toBeInTheDocument();
  });

  it("counts a selected filter's terms without its own selections", () => {
    mockQueryFilters = { 'includedInDataCatalog.name': ['Zenodo'] };
    const ownAggregations = { includedInDataCatalog: {} };
    useOwnFacetAggregations.mockReturnValue(ownAggregations);

    render(
      <Filters
        selectedFilters={mockQueryFilters}
        removeAllFilters={jest.fn()}
      />,
    );

    expect(useOwnFacetAggregations).toHaveBeenCalledWith(
      expect.objectContaining({
        filters: mockQueryFilters,
        params: expect.objectContaining({ q: 'virus' }),
      }),
    );
    // The main query gets them; the baseline must not, since it lists the
    // terms the selections rule out.
    const callsWith = (filter: string) =>
      useFilterQueries.mock.calls
        .map(([options]) => options)
        .filter(options => options.params.extra_filter === filter);
    expect(
      callsWith('(includedInDataCatalog.name:("Zenodo"))').every(
        options => options.facetAggregations === ownAggregations,
      ),
    ).toBe(true);
    expect(
      callsWith('').every(options => options.facetAggregations === undefined),
    ).toBe(true);
    expect(callsWith('')).not.toHaveLength(0);
  });

  describe('Specified and Unspecified', () => {
    const SOURCE = 'includedInDataCatalog.name';
    const PATHOGEN = 'infectiousAgent.displayName.raw';
    // Only the Sources list renders here, so the selections are made in it.
    const select = (
      selectedFilters: Record<string, any>,
      selection: string[],
    ) => {
      mockListSelection = selection;
      render(
        <Filters
          selectedFilters={selectedFilters}
          removeAllFilters={jest.fn()}
        />,
      );
      fireEvent.click(screen.getByText('select-filter'));
      return decodeURIComponent(updateRoute.mock.lastCall[1].filters);
    };

    it('ORs Unspecified with values and keeps the other facets', () => {
      expect(
        select({ [SOURCE]: ['Zenodo'], [PATHOGEN]: ['Enterovirus'] }, [
          'Zenodo',
          '-_exists_',
        ]),
      ).toBe(
        `(${SOURCE}:("Zenodo") OR (-_exists_:("${SOURCE}"))) AND ` +
          `(${PATHOGEN}:("Enterovirus"))`,
      );
    });

    it('selecting Specified clears only its own facet', () => {
      expect(
        select(
          {
            [SOURCE]: ['Zenodo', { '-_exists_': [SOURCE] }],
            [PATHOGEN]: ['Enterovirus'],
          },
          ['Zenodo', '-_exists_', '_exists_'],
        ),
      ).toBe(
        `(${SOURCE}:(_exists_:("${SOURCE}"))) AND ` +
          `(${PATHOGEN}:("Enterovirus"))`,
      );
    });

    it("a value replaces Specified, and leaves another facet's Specified", () => {
      expect(
        select(
          {
            [SOURCE]: [{ _exists_: [SOURCE] }],
            [PATHOGEN]: [{ _exists_: [PATHOGEN] }],
          },
          ['_exists_', 'Zenodo'],
        ),
      ).toBe(
        `(${SOURCE}:("Zenodo")) AND ` +
          `(${PATHOGEN}:(_exists_:("${PATHOGEN}")))`,
      );
    });
  });

  describe('selection count and Clear', () => {
    const SOURCE = 'includedInDataCatalog.name';
    const PATHOGEN = 'infectiousAgent.displayName.raw';
    const renderFilters = (selectedFilters: Record<string, any>) =>
      render(
        <Filters
          selectedFilters={selectedFilters}
          removeAllFilters={jest.fn()}
        />,
      );
    const clearedFilters = () =>
      decodeURIComponent(updateRoute.mock.lastCall[1].filters ?? '');

    it('counts each selected option, Unspecified included', () => {
      renderFilters({
        [SOURCE]: ['Zenodo', 'Figshare', { '-_exists_': [SOURCE] }],
      });

      expect(screen.getByText('Sources selected: 3')).toBeInTheDocument();
    });

    it('counts values held in a source link `_or` group', () => {
      renderFilters({
        _or: [{ [SOURCE]: ['ImmuneSpace'] }, { [SOURCE]: ['DDE'], _id: ['x'] }],
      });

      expect(screen.getByText('Sources selected: 2')).toBeInTheDocument();
    });

    it('counts a date range as one selection', () => {
      renderFilters({
        date: ['2000-01-01', '2026-12-31', { '-_exists_': ['date'] }],
      });

      expect(screen.getByText('Date selected: 1')).toBeInTheDocument();
      expect(screen.getByText('Sources selected: 0')).toBeInTheDocument();
    });

    it('clears one filter and keeps the others', () => {
      renderFilters({
        [SOURCE]: ['Zenodo', { _exists_: [SOURCE] }],
        [PATHOGEN]: ['Enterovirus', { '-_exists_': [PATHOGEN] }],
      });

      fireEvent.click(screen.getByText('clear-Sources'));

      expect(updateRoute).toHaveBeenLastCalledWith(
        expect.anything(),
        expect.objectContaining({ from: 1 }),
      );
      expect(clearedFilters()).toBe(
        `(${PATHOGEN}:("Enterovirus") OR (-_exists_:("${PATHOGEN}")))`,
      );
    });

    it('clears values held in an `_or` group the way unticking them does', () => {
      renderFilters({
        _or: [{ [SOURCE]: ['ImmuneSpace'] }, { [SOURCE]: ['DDE'], _id: ['x'] }],
        [PATHOGEN]: ['Enterovirus'],
      });

      fireEvent.click(screen.getByText('clear-Sources'));

      expect(clearedFilters()).toBe(`(${PATHOGEN}:("Enterovirus"))`);
    });

    it("clears the date range like the date filter's reset", () => {
      renderFilters({ date: ['2000-01-01', '2026-12-31'] });

      fireEvent.click(screen.getByText('clear-Date'));

      expect(updateRoute).toHaveBeenLastCalledWith(
        expect.anything(),
        expect.objectContaining({ applyDefaultDate: 'false' }),
      );
      expect(clearedFilters()).toBe('');
    });
  });
});
