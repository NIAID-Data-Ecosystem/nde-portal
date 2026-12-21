import userEvent from '@testing-library/user-event';
import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from 'src/__tests__/utils/render';

import { FiltersList, groupTerms, sortTerms } from '../../components/list';
import FILTERS_COPY from '../../filters-copy.json';

let mockMetadataAvailability = true;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  get SHOW_FILTER_METADATA_AVAILABILITY() {
    return mockMetadataAvailability;
  },
}));

jest.mock('react-window', () => {
  const React = require('react');
  // Renders every row, but keeps react-window's contract: `children` is a row
  // component (rendered with createElement, so its identity decides whether
  // rows remount) that receives `itemData` as `data`.
  const VariableSizeList = ({ itemCount, itemData, children: Row }: any) => (
    <div data-testid='virtual-list'>
      {Array.from({ length: itemCount }, (_, index) => (
        <Row key={index} index={index} style={{}} data={itemData} />
      ))}
    </div>
  );
  return {
    ...jest.requireActual('react-window'),
    VariableSizeList: React.forwardRef((props: any, _ref: any) => (
      <VariableSizeList {...props} />
    )),
  };
});

jest.mock('src/components/search-input', () => ({
  SearchInput: ({ value, handleChange, onClose, placeholder }: any) => (
    <>
      <input
        data-testid='search-input'
        value={value}
        placeholder={placeholder}
        onChange={handleChange}
      />
      <button onClick={onClose}>clear</button>
    </>
  ),
}));

describe('filters/components/list', () => {
  afterEach(() => {
    mockMetadataAvailability = true;
  });

  const baseProps = {
    colorPalette: 'primary',
    terms: [
      { term: 'a', label: 'Alpha', count: 1 },
      { term: '-_exists_', label: 'No', count: 2 },
      { term: 'z', label: 'Zulu', count: 0, groupBy: 'Group B' },
      { term: 'b', label: 'Beta', count: 3, groupBy: 'Group A' },
    ],
    searchPlaceholder: 'Search',
    selectedFilters: ['a'],
    handleSelectedFilters: jest.fn(),
    loading: false,
    config: {
      id: 'x',
      name: 'Test Filter',
      property: 'x',
      category: 'Shared',
      queryType: 'facet',
      description: '',
      groupBy: [{ property: 'Group A', label: 'Group A Label' }],
    },
  } as any;

  it('renders no-results state when terms are empty and not loading', () => {
    render(<FiltersList {...baseProps} terms={[]} />);
    expect(
      screen.getByText(/no results with test filter information/i),
    ).toBeInTheDocument();
  });

  it('renders list and filters by search input', async () => {
    render(<FiltersList {...baseProps} />);
    expect(screen.getByPlaceholderText('Search')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('search-input'), {
      target: { value: 'beta' },
    });

    await waitFor(() => {
      expect(screen.getByText('Beta')).toBeInTheDocument();
      expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
    });
  });

  it('matches the Any/No options by the label they show, not their data label', async () => {
    // Without SHOW_FILTER_METADATA_AVAILABILITY the search covers them too.
    mockMetadataAvailability = false;
    render(<FiltersList {...baseProps} />);
    const search = screen.getByTestId('search-input');

    // SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS is on: "-_exists_" (data label
    // "No") shows as "Unspecified".
    fireEvent.change(search, {
      target: { value: FILTERS_COPY.existsOptions.unspecified.toLowerCase() },
    });
    await waitFor(() => {
      expect(
        screen.getByText(FILTERS_COPY.existsOptions.unspecified),
      ).toBeInTheDocument();
      expect(screen.queryByText('Beta')).not.toBeInTheDocument();
    });

    fireEvent.change(search, { target: { value: 'no' } });
    await waitFor(() => {
      expect(
        screen.queryByText(FILTERS_COPY.existsOptions.unspecified),
      ).not.toBeInTheDocument();
    });
  });

  it('keeps rows mounted when the list re-renders', () => {
    const { rerender } = render(<FiltersList {...baseProps} />);
    const row = screen.getByText('Beta').closest('.virtualized-row');

    // Same selection, new array: the list re-renders but nothing changed.
    rerender(
      <FiltersList
        {...baseProps}
        selectedFilters={[...baseProps.selectedFilters]}
      />,
    );

    expect(row).toBeInTheDocument();
    expect(screen.getByText('Beta').closest('.virtualized-row')).toBe(row);
  });

  describe('Metadata Availability section', () => {
    const { heading, specified, unspecified } = FILTERS_COPY.existsOptions;
    const terms = [
      { term: '_exists_', label: 'Any', count: 5 },
      { term: '-_exists_', label: 'No', count: 2 },
      { term: 'a', label: 'Alpha', count: 1 },
      { term: 'b', label: 'Beta', count: 3 },
    ];

    const renderList = async (props: Record<string, any> = {}) => {
      const result = render(
        <FiltersList
          {...baseProps}
          terms={terms}
          selectedFilters={[]}
          config={{ ...baseProps.config, groupBy: undefined }}
          {...props}
        />,
      );
      await act(async () => {});
      return result;
    };
    const availability = () => screen.getByRole('group', { name: heading });
    const option = (name: string) =>
      within(availability()).getByRole('checkbox', {
        name: new RegExp(`^${name}`),
      });
    const value = (name: string) =>
      within(screen.getByTestId('virtual-list')).getByRole('checkbox', {
        name: new RegExp(`^${name}`),
      });

    it('lists Specified and Unspecified under their own heading, apart from the values', async () => {
      await renderList();

      expect(option(unspecified)).toBeInTheDocument();
      expect(option(specified)).toBeInTheDocument();
      expect(within(availability()).getByRole('separator')).toBeInTheDocument();
      expect(
        within(availability()).queryByText('Alpha'),
      ).not.toBeInTheDocument();
      expect(value('Alpha')).toBeInTheDocument();
      expect(value('Beta')).toBeInTheDocument();
    });

    it.each([
      ['Specified', '_exists_'],
      ['Unspecified', '-_exists_'],
    ])(
      'keeps the values listed, enabled and unchecked when %s is selected',
      async (_, selected) => {
        await renderList({ selectedFilters: [selected] });

        [value('Alpha'), value('Beta')].forEach(checkbox => {
          expect(checkbox).toBeEnabled();
          expect(checkbox).not.toBeChecked();
        });
      },
    );

    it('shows Unspecified and values restored from the URL as checked', async () => {
      await renderList({ selectedFilters: ['-_exists_', 'a'] });

      expect(option(unspecified)).toBeChecked();
      expect(option(specified)).not.toBeChecked();
      expect(value('Alpha')).toBeChecked();
      expect(value('Beta')).not.toBeChecked();
    });

    it('emits the whole selection, so a value can be added to Unspecified', async () => {
      const handleSelectedFilters = jest.fn();
      await renderList({
        selectedFilters: ['-_exists_'],
        handleSelectedFilters,
      });

      await userEvent.click(value('Beta'));

      expect(handleSelectedFilters).toHaveBeenCalledWith(['-_exists_', 'b']);
    });

    it('searches the values only', async () => {
      await renderList();

      fireEvent.change(screen.getByTestId('search-input'), {
        target: { value: 'beta' },
      });
      await waitFor(() => {
        expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
      });
      expect(option(unspecified)).toBeInTheDocument();
      expect(option(specified)).toBeInTheDocument();

      // Their labels don't match a search either.
      fireEvent.change(screen.getByTestId('search-input'), {
        target: { value: unspecified },
      });
      expect(
        await screen.findByText('No test filter filters match your search.'),
      ).toBeInTheDocument();
      expect(screen.queryByText('Beta')).not.toBeInTheDocument();
    });

    it('says so when the search matches no values, and keeps the options', async () => {
      await renderList();

      fireEvent.change(screen.getByTestId('search-input'), {
        target: { value: 'zzz' },
      });

      expect(
        await screen.findByText('No test filter filters match your search.'),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('virtual-list')).not.toBeInTheDocument();
      expect(option(unspecified)).toBeInTheDocument();
      expect(option(specified)).toBeInTheDocument();

      // Clearing the search brings the values back.
      fireEvent.click(screen.getByText('clear'));
      await waitFor(() => expect(value('Alpha')).toBeInTheDocument());
    });

    it('shows the empty state in place of the values when the filter has none', async () => {
      await renderList({ terms: terms.slice(0, 2) });

      expect(option(unspecified)).toBeInTheDocument();
      expect(option(specified)).toBeInTheDocument();
      expect(
        screen.getByText(/no results with test filter information/i),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('virtual-list')).not.toBeInTheDocument();
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('keeps the search box when the filter has nothing to list', async () => {
      await renderList({ terms: [] });

      expect(
        screen.getByText(/no results with test filter information/i),
      ).toBeInTheDocument();
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('waits for the counts before showing that empty state', async () => {
      await renderList({ terms: terms.slice(0, 2), isUpdating: true });

      expect(
        screen.queryByText(/no results with test filter information/i),
      ).not.toBeInTheDocument();
      expect(screen.getByTestId('search-input')).toBeInTheDocument();
    });

    it('is left out for filters without them', async () => {
      await renderList({ terms: terms.slice(2) });

      expect(
        screen.queryByRole('group', { name: heading }),
      ).not.toBeInTheDocument();
      expect(value('Alpha')).toBeInTheDocument();
    });

    it('replaces the search box with the empty state, without the flag', async () => {
      mockMetadataAvailability = false;
      await renderList({ terms: [] });

      expect(
        screen.getByText(/no results with test filter information/i),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('search-input')).not.toBeInTheDocument();
    });

    it('hides the values when Specified is selected, without the flag', async () => {
      mockMetadataAvailability = false;
      await renderList({ selectedFilters: ['_exists_'] });

      expect(
        screen.queryByRole('group', { name: heading }),
      ).not.toBeInTheDocument();
      expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
      expect(screen.getByText(specified)).toBeInTheDocument();
    });
  });

  it('sortTerms orders selected and exists terms first then by count', () => {
    const sorted = sortTerms(
      [
        { term: 'd', label: 'D', count: 1 },
        { term: '_exists_', label: 'Any', count: 1 },
        { term: '-_exists_', label: 'No', count: 1 },
        { term: 'a', label: 'A', count: 5 },
      ],
      ['d'],
    );

    expect(sorted.map(x => x.term)).toEqual([
      'd',
      '-_exists_',
      '_exists_',
      'a',
    ]);
  });

  it('groupTerms applies ordered groups, ungrouped fallback, and undefined guard', () => {
    expect(groupTerms(undefined as any, [])).toEqual([]);
    const grouped = groupTerms(baseProps.terms, [], baseProps.config.groupBy);
    expect(grouped.some(x => x.isHeader && x.label === 'Group A Label')).toBe(
      true,
    );
    expect(grouped.some(x => x.term === '-_exists_')).toBe(true);
  });
});
