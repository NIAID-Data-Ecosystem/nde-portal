import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from 'src/__tests__/utils/render';

import { FilterTags } from '../../../components/tag';
import FILTERS_COPY from '../../../filters-copy.json';

const resetPagination = jest.fn();

let mockGroupedTags = false;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  get SHOW_GROUPED_FILTER_TAGS() {
    return mockGroupedTags;
  },
}));

jest.mock('src/views/search/context/pagination-context', () => ({
  usePaginationContext: () => ({ resetPagination }),
}));

jest.mock('src/views/search/components/search-results-header', () => ({
  SearchResultsHeading: ({ children }: any) => <h2>{children}</h2>,
}));

jest.mock('src/views/search/components/filters/utils/query-string', () => ({
  ...jest.requireActual(
    'src/views/search/components/filters/utils/query-string',
  ),
  queryFilterObject2String: jest.fn(() => '(compiled-filter)'),
}));

const { queryFilterObject2String } = jest.requireMock(
  'src/views/search/components/filters/utils/query-string',
);

describe('filters/components/tag', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGroupedTags = false;
  });

  const filtersConfig = [
    {
      id: 'topic',
      property: 'topic',
      name: 'Topic',
      description: '',
      category: 'Shared',
      queryType: 'facet',
    },
    {
      id: 'date',
      property: 'date',
      name: 'Date',
      description: '',
      category: 'Shared',
      queryType: 'histogram',
    },
  ] as any;

  it('renders nothing when there are no selected tags', () => {
    const { container } = render(
      <FilterTags
        filtersConfig={filtersConfig}
        selectedFilters={{}}
        handleRouteUpdate={jest.fn()}
        removeAllFilters={jest.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders tags, clears all, and removes a single selected value', () => {
    const handleRouteUpdate = jest.fn();
    const removeAllFilters = jest.fn();
    render(
      <FilterTags
        filtersConfig={filtersConfig}
        selectedFilters={{
          topic: ['alpha'],
          date: ['2020-01-01', '2021-12-31'],
        }}
        handleRouteUpdate={handleRouteUpdate}
        removeAllFilters={removeAllFilters}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /clear all/i }));
    expect(resetPagination).toHaveBeenCalled();
    expect(removeAllFilters).toHaveBeenCalled();

    // Each tag's remove button names the filter it removes.
    const closeButtons = screen.getAllByRole('button', {
      name: /^Remove .+ filter$/,
    });
    expect(closeButtons).toHaveLength(2);
    fireEvent.click(closeButtons[0]);
    expect(handleRouteUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ filters: '(compiled-filter)' }),
    );
  });

  it('renders and removes tags for an `_or` field outside the filter list', () => {
    const handleRouteUpdate = jest.fn();
    render(
      <FilterTags
        filtersConfig={filtersConfig}
        selectedFilters={{
          _or: [{ topic: ['alpha'] }, { topic: ['beta'], _id: ['dde_123'] }],
        }}
        handleRouteUpdate={handleRouteUpdate}
        removeAllFilters={jest.fn()}
      />,
    );

    expect(screen.getByText('ID: dde_123')).toBeInTheDocument();

    // Removing the `_id` drops the `_or` entry it's AND-ed into, flattening
    // the group back to a plain filter.
    // Tags render in order: "Topic: alpha", "Topic: beta", "ID: dde_123".
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove ID: dde_123 filter' }),
    );
    expect(queryFilterObject2String).toHaveBeenLastCalledWith({
      topic: ['alpha'],
      _id: [],
    });
    expect(handleRouteUpdate).toHaveBeenCalled();
  });

  describe('Specified and Unspecified', () => {
    const { specified, unspecified } = FILTERS_COPY.existsOptions;

    it('gives Specified one tag', () => {
      render(
        <FilterTags
          filtersConfig={filtersConfig}
          selectedFilters={{ topic: [{ _exists_: ['topic'] }] }}
          handleRouteUpdate={jest.fn()}
          removeAllFilters={jest.fn()}
        />,
      );

      expect(
        screen.getAllByRole('button', { name: /^Remove .+ filter$/ }),
      ).toHaveLength(1);
      expect(screen.getByText(`Topic: ${specified}`)).toBeInTheDocument();
    });

    it('removes Unspecified and the values combined with it one at a time', () => {
      const handleRouteUpdate = jest.fn();
      const unspecifiedValue = { '-_exists_': ['topic'] };
      render(
        <FilterTags
          filtersConfig={filtersConfig}
          selectedFilters={{ topic: ['alpha', unspecifiedValue] }}
          handleRouteUpdate={handleRouteUpdate}
          removeAllFilters={jest.fn()}
        />,
      );

      fireEvent.click(
        screen.getByRole('button', {
          name: `Remove Topic: ${unspecified} filter`,
        }),
      );
      expect(queryFilterObject2String).toHaveBeenLastCalledWith({
        topic: ['alpha'],
      });

      fireEvent.click(
        screen.getByRole('button', { name: 'Remove Topic: alpha filter' }),
      );
      expect(queryFilterObject2String).toHaveBeenLastCalledWith({
        topic: [unspecifiedValue],
      });
      expect(handleRouteUpdate).toHaveBeenCalledTimes(2);
    });
  });

  describe('grouped by filter (SHOW_GROUPED_FILTER_TAGS)', () => {
    beforeEach(() => {
      mockGroupedTags = true;
    });

    const SOURCES = 'includedInDataCatalog.name';
    const groupedConfig = [
      ...filtersConfig,
      {
        id: 'includedInDataCatalog',
        property: SOURCES,
        name: 'Sources',
        description: '',
        category: 'Shared',
        queryType: 'source',
      },
    ] as any;

    // Each render flushes the microtask zag starts its machines in (the
    // Collapsible), so its state updates land inside act.
    const flushZag = () => act(async () => {});
    const renderTags = async (selectedFilters: Record<string, any>) => {
      const handleRouteUpdate = jest.fn();
      const removeAllFilters = jest.fn();
      const ui = (filters: Record<string, any>) => (
        <FilterTags
          filtersConfig={groupedConfig}
          selectedFilters={filters}
          handleRouteUpdate={handleRouteUpdate}
          removeAllFilters={removeAllFilters}
        />
      );
      const utils = render(ui(selectedFilters));
      await flushZag();
      return {
        handleRouteUpdate,
        removeAllFilters,
        rerender: async (filters: Record<string, any>) => {
          utils.rerender(ui(filters));
          await flushZag();
        },
      };
    };

    it('names each filter once, over tags that show only their values', async () => {
      await renderTags({ topic: ['alpha', 'beta'], [SOURCES]: ['Zenodo'] });

      expect(
        screen.getByRole('heading', { level: 2, name: 'Active Filters (3)' }),
      ).toBeInTheDocument();

      const topic = screen.getByRole('group', { name: 'Topic' });
      expect(
        within(topic)
          .getAllByRole('listitem')
          .map(item => item.textContent),
      ).toEqual(['alpha', 'beta']);
      expect(
        within(screen.getByRole('group', { name: 'Sources' })).getByText(
          'Zenodo',
        ),
      ).toBeInTheDocument();

      // Remove buttons still say which filter the value is in.
      expect(
        within(topic).getByRole('button', {
          name: 'Remove Topic: alpha filter',
        }),
      ).toBeInTheDocument();
    });

    it('removes one value at a time', async () => {
      const { handleRouteUpdate } = await renderTags({
        topic: ['alpha', 'beta'],
        [SOURCES]: ['Zenodo'],
      });

      fireEvent.click(
        screen.getByRole('button', { name: 'Remove Topic: beta filter' }),
      );
      expect(queryFilterObject2String).toHaveBeenLastCalledWith({
        topic: ['alpha'],
        [SOURCES]: ['Zenodo'],
      });
      expect(resetPagination).toHaveBeenCalled();
      expect(handleRouteUpdate).toHaveBeenCalledWith({
        from: 1,
        filters: '(compiled-filter)',
      });
    });

    it("clears a filter the way the panel's Clear does", async () => {
      const { handleRouteUpdate } = await renderTags({
        _or: [{ [SOURCES]: ['ImmPort'] }, { _id: ['dde_123'] }],
        topic: ['alpha'],
      });

      fireEvent.click(
        screen.getByRole('button', { name: 'Clear Selection in Sources' }),
      );
      // As unticking every Sources box does: the source leaves its `_or`
      // group, and the group's last entry becomes a plain filter.
      expect(queryFilterObject2String).toHaveBeenLastCalledWith({
        topic: ['alpha'],
        [SOURCES]: [],
        _id: ['dde_123'],
      });
      expect(resetPagination).toHaveBeenCalled();
      expect(handleRouteUpdate).toHaveBeenCalledWith({
        from: 1,
        filters: '(compiled-filter)',
      });
    });

    it('opts out of the default date range when Date is cleared', async () => {
      const { handleRouteUpdate } = await renderTags({
        date: ['2020-01-01', '2021-12-31', { '-_exists_': ['date'] }],
        topic: ['alpha'],
      });

      fireEvent.click(
        screen.getByRole('button', { name: 'Clear Selection in Date' }),
      );
      expect(queryFilterObject2String).toHaveBeenLastCalledWith({
        date: [],
        topic: ['alpha'],
      });
      expect(handleRouteUpdate).toHaveBeenCalledWith({
        from: 1,
        filters: '(compiled-filter)',
        applyDefaultDate: 'false',
      });
    });

    it('keeps Clear All', async () => {
      const { removeAllFilters } = await renderTags({ topic: ['alpha'] });

      fireEvent.click(screen.getByRole('button', { name: /clear all/i }));
      expect(resetPagination).toHaveBeenCalled();
      expect(removeAllFilters).toHaveBeenCalled();
    });

    it('drops a group with its last tag and moves focus to the next tag', async () => {
      const { rerender } = await renderTags({
        topic: ['alpha'],
        [SOURCES]: ['Zenodo', 'ImmPort'],
      });

      const remove = screen.getByRole('button', {
        name: 'Remove Topic: alpha filter',
      });
      remove.focus();
      fireEvent.click(remove);
      await rerender({ topic: [], [SOURCES]: ['Zenodo', 'ImmPort'] });

      expect(
        screen.queryByRole('group', { name: 'Topic' }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Remove Sources: Zenodo filter' }),
      ).toHaveFocus();
    });

    it("doesn't take focus back once the user has moved on", async () => {
      const { rerender } = await renderTags({ topic: ['alpha', 'beta'] });

      fireEvent.click(
        screen.getByRole('button', { name: 'Remove Topic: alpha filter' }),
      );
      const elsewhere = document.createElement('button');
      document.body.appendChild(elsewhere);
      elsewhere.focus();
      await rerender({ topic: ['beta'] });

      expect(elsewhere).toHaveFocus();
      elsewhere.remove();
    });

    describe('How are my filters combined?', () => {
      const getTrigger = () =>
        screen.getByRole('button', { name: 'How are my filters combined?' });
      const getPanel = () =>
        document.getElementById(getTrigger().getAttribute('aria-controls')!)!;

      it('shows from two selections, collapsed', async () => {
        const { rerender } = await renderTags({ topic: ['alpha'] });
        expect(
          screen.queryByRole('button', {
            name: 'How are my filters combined?',
          }),
        ).not.toBeInTheDocument();

        await rerender({ topic: ['alpha', 'beta'] });
        expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');
        // No operators in the default view.
        expect(getPanel()).not.toBeVisible();
      });

      it('spells out the selections, with AND between filters', async () => {
        await renderTags({
          topic: ['alpha', 'beta'],
          [SOURCES]: ['Zenodo', { '-_exists_': [SOURCES] }],
        });

        await act(async () => {
          fireEvent.click(getTrigger());
        });
        expect(getTrigger()).toHaveAttribute('aria-expanded', 'true');
        const panel = getPanel();
        await waitFor(() => expect(panel).toBeVisible());

        expect(panel).toHaveTextContent(
          'Your results must meet all of the following criteria:',
        );
        expect(within(panel).getByText('all').tagName).toBe('STRONG');
        const criteria = within(panel).getAllByRole('listitem');
        expect(criteria.map(item => item.textContent)).toEqual([
          'Topicalpha or beta.',
          'ANDSourcesZenodo or no specified sources.',
        ]);
      });

      it('updates as the selections change', async () => {
        const { rerender } = await renderTags({ topic: ['alpha', 'beta'] });
        await act(async () => {
          fireEvent.click(getTrigger());
        });
        await waitFor(() => expect(getPanel()).toBeVisible());
        expect(within(getPanel()).queryByText('AND')).not.toBeInTheDocument();

        await rerender({
          topic: ['alpha', 'beta'],
          date: ['2020-01-01', '2021-12-31'],
        });
        expect(within(getPanel()).getByText('AND')).toBeInTheDocument();
        expect(
          within(getPanel()).getByText('From 2020-01-01 to 2021-12-31.'),
        ).toBeInTheDocument();
      });

      it("lists a source link's alternatives under one criterion", async () => {
        await renderTags({
          _or: [{ [SOURCES]: ['ImmPort'] }, { _id: ['dde_123'] }],
        });

        await act(async () => {
          fireEvent.click(getTrigger());
        });
        await waitFor(() => expect(getPanel()).toBeVisible());
        expect(
          within(getPanel()).getByText('Sources or ID'),
        ).toBeInTheDocument();
        expect(
          within(getPanel()).getByText('At least one of the following:'),
        ).toBeInTheDocument();
        expect(
          within(getPanel()).getByText('Sources: ImmPort'),
        ).toBeInTheDocument();
        expect(within(getPanel()).getByText('ID: dde_123')).toBeInTheDocument();
      });
    });
  });
});
