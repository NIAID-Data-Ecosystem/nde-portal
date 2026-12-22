import { Box, CheckboxGroup, Separator, Text } from '@chakra-ui/react';
import { partition } from 'lodash';
import React, {
  type JSX,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  areEqual,
  ListChildComponentProps,
  VariableSizeList as List,
} from 'react-window';
import { formatText } from 'src/components/rich-text';
import { SearchInput } from 'src/components/search-input';
import {
  SHOW_FILTER_ANY_NO_EXCLUSIVITY,
  SHOW_FILTER_METADATA_AVAILABILITY,
} from 'src/utils/feature-flags';
import { useDebounceValue, useIsomorphicLayoutEffect } from 'usehooks-ts';

import FILTERS_COPY from '../filters-copy.json';
import { FilterConfig, FilterItem, FilterTermType } from '../types';
import {
  Checkbox,
  FilterGroupHeading,
  transformCheckboxLabel,
} from './checkbox';

// Rows are measured after they mount, so the list starts out assuming every row
// is this tall.
const DEFAULT_ROW_SIZE = 40;

// Measured heights are cached per term rather than per index: searching shifts
// which term sits at a given index, and a height cached by index would lay the
// new term out at the old one's height until it happened to be re-measured.
const getItemKey = ({ isHeader, term }: FilterItem) =>
  `${isHeader ? 'header' : 'term'}:${term}`;

interface RowData {
  items: FilterItem[];
  renderItem: (props: FilterItem) => JSX.Element;
  setItemSize: (index: number, key: string, size: number) => void;
}

// A single measured row. The height of a filter option is not known ahead of
// time - a term with both a common and a scientific name wraps onto two lines,
// and any label can re-wrap when the panel changes width - so each row reports
// its rendered height back to the list.
//
// This must stay a stable, module-level component. react-window renders its
// `children` with createElement, so an inline row function is a new component
// type on every render and React remounts every row - replaying each
// checkbox's Skeleton fade-in, which made the whole list flicker whenever the
// search term or the selection changed.
const Row = React.memo(
  ({ data, index, style }: ListChildComponentProps<RowData>) => {
    const { items, renderItem, setItemSize } = data;
    const item = items[index];
    const itemKey = getItemKey(item);
    const ref = useRef<HTMLDivElement>(null);

    // Measured in a layout effect so a row that has just mounted, or that now
    // shows a different term, is corrected before the browser paints it at a
    // stale height overlapping its neighbour.
    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;

      const measure = () => setItemSize(index, itemKey, el.clientHeight);
      measure();

      if (typeof ResizeObserver === 'undefined') return;

      // Keep measuring after mount: a row's height also changes when its loading
      // skeleton is replaced with the real label, or when the label re-wraps as
      // the filter panel is resized.
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }, [index, itemKey, setItemSize]);

    return (
      <div className='virtualized-row' style={style}>
        <div ref={ref}>{renderItem(item)}</div>
      </div>
    );
  },
  areEqual,
);

// VirtualizedList component to render the list of filter terms
const VirtualizedList = React.memo(
  ({
    children,
    items,
  }: {
    items: FilterItem[];
    children: (props: FilterItem) => JSX.Element;
  }) => {
    const listRef = useRef<List>(null);
    const itemSizes = useRef(new Map<string, number>());

    const setItemSize = useCallback(
      (index: number, key: string, size: number) => {
        // A hidden or not-yet-painted row measures 0; keep the default until it
        // reports a real height.
        if (!size || itemSizes.current.get(key) === size) return;

        // Record the measurement *before* invalidating the list's cached offsets.
        // Resetting first makes react-window recalculate against the size this
        // row had a moment ago, which left taller rows overlapping the row below
        // them until some later event happened to invalidate the cache again.
        itemSizes.current.set(key, size);
        listRef.current?.resetAfterIndex?.(index);
      },
      [],
    );

    // react-window caches row offsets by index, so when the items change those
    // offsets belong to whichever terms used to be at each index. Recompute them
    // from the per-term sizes before the browser paints.
    useIsomorphicLayoutEffect(() => {
      listRef.current?.resetAfterIndex?.(0);
    }, [items]);

    const itemData = useMemo<RowData>(
      () => ({ items, renderItem: children, setItemSize }),
      [items, children, setItemSize],
    );

    return (
      <Box
        pr={2}
        pb={2}
        css={{
          '& >.virtualized-list::-webkit-scrollbar': {
            width: '8px',
            height: '7px',
          },

          '& >.virtualized-list::-webkit-scrollbar-track': {
            background: 'blackAlpha.100',
            borderRadius: '8px',
          },

          '& >.virtualized-list::-webkit-scrollbar-thumb': {
            background: 'gray.300',
            borderRadius: '8px',
          },

          '& &:hover>.virtualized-list::-webkit-scrollbar-thumb': {
            background: 'text.placeholder',
          },
        }}
      >
        <List
          className='virtualized-list'
          ref={listRef}
          width='100%'
          height={
            items.length > 10
              ? 400
              : Math.max(100, items.length * DEFAULT_ROW_SIZE)
          }
          itemCount={items.length}
          itemData={itemData}
          itemSize={index =>
            itemSizes.current.get(getItemKey(items[index])) ?? DEFAULT_ROW_SIZE
          }
        >
          {Row}
        </List>
      </Box>
    );
  },
);

export const sortTerms = (terms: FilterItem[], selectedFilters: string[]) => {
  const selectedSet = new Set(selectedFilters);

  return terms.sort((a, b) => {
    // Place selected filters at the top of their group
    const aSelected = selectedSet.has(a.term);
    const bSelected = selectedSet.has(b.term);

    if (aSelected !== bSelected) return aSelected ? -1 : 1;
    // Terms -_exists_ (labelled as Not Specified) is always first followed by _exists_ (labelled as Any) - no matter the count.
    if (a.term.includes('-_exists_') !== b.term.includes('-_exists_'))
      return a.term.includes('-_exists_') ? -1 : 1;

    if (a.term.includes('_exists_') !== b.term.includes('_exists_'))
      return a.term.includes('_exists_') ? -1 : 1;

    // Sort by count in descending order
    if (a.count !== b.count) return (b.count ?? 0) - (a.count ?? 0);

    return a.label.localeCompare(b.label, undefined, { sensitivity: 'base' });
  });
};

export const groupTerms = (
  terms: FilterTermType[],
  selectedFilters: string[],
  groupOrder?: FilterConfig['groupBy'],
) => {
  if (!terms) {
    return [];
  }
  const groupedTerms: Record<string, FilterItem[]> = terms.reduce(
    (acc, term) => {
      const group =
        term.groupBy ||
        (term.term.includes('_exists_') && '_exists_') ||
        'Ungrouped';
      if (!acc[group]) acc[group] = [];
      acc[group].push(term);
      return acc;
    },
    {} as Record<string, FilterItem[]>,
  );

  Object.keys(groupedTerms).forEach(group => {
    groupedTerms[group] = sortTerms(groupedTerms[group], selectedFilters);
  });

  const results: FilterItem[] = [];

  // Append the _exists_ group first if it exists.
  if (groupedTerms['_exists_']) {
    results.push(...groupedTerms['_exists_']);
    delete groupedTerms['_exists_'];
  }

  // Process group order if provided
  groupOrder?.forEach(({ property, label }) => {
    if (groupedTerms[property]) {
      results.push({
        label,
        count: groupedTerms[property].length,
        term: property,
        isHeader: true,
      });
      results.push(...groupedTerms[property]);
      delete groupedTerms[property];
    }
  });

  // Append remaining groups alphabetically, except for "Ungrouped"
  Object.keys(groupedTerms)
    .sort()
    .forEach(group => {
      if (group !== 'Ungrouped') {
        results.push({
          label: group,
          count: groupedTerms[group].length,
          term: group,
          isHeader: true,
        });
        results.push(...groupedTerms[group]);
      }
    });

  // Append "Ungrouped" terms at the end without header
  if (groupedTerms['Ungrouped']) {
    results.push(...groupedTerms['Ungrouped']);
  }

  return results;
};

// Define the props interface for the FiltersList component
interface FiltersListProps {
  colorPalette: string;
  terms: FilterTermType[];
  searchPlaceholder: string;
  selectedFilters: string[];
  handleSelectedFilters: (arg: string[]) => void;
  loading: boolean;
  isUpdating?: boolean;
  config: FilterConfig;
}

export const FiltersList: React.FC<FiltersListProps> = React.memo(
  ({
    colorPalette,
    config,
    handleSelectedFilters,
    loading,
    isUpdating,
    searchPlaceholder,
    selectedFilters,
    terms: resultTerms,
  }) => {
    // filter out terms that are undefined or null or empty strings
    const terms = useMemo(() => {
      const filteredTerms =
        resultTerms?.filter(
          term =>
            term.term !== undefined && term.term !== null && term.term !== '',
        ) || [];

      // Behind the SHOW_FILTER_ANY_NO_EXCLUSIVITY feature flag: until
      // approved for production, checking "Any"/"No" does not hide the
      // other options for this filter. SHOW_FILTER_METADATA_AVAILABILITY
      // keeps them listed too.
      if (
        !SHOW_FILTER_ANY_NO_EXCLUSIVITY ||
        SHOW_FILTER_METADATA_AVAILABILITY
      ) {
        return filteredTerms;
      }

      // If the user has checked "Any <filter>" (_exists_) or
      // "No <filter>" (-_exists_), the other facet values (and the opposite
      // exists/not-exists option) are no longer relevant to choose from, so
      // hide them and only show the one option the user selected.
      if (selectedFilters.includes('_exists_')) {
        return filteredTerms.filter(term => term.term === '_exists_');
      }
      if (selectedFilters.includes('-_exists_')) {
        return filteredTerms.filter(term => term.term === '-_exists_');
      }

      return filteredTerms;
    }, [resultTerms, selectedFilters]);

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm] = useDebounceValue(searchTerm, 300);

    // Handle search input change and update the search term in the useFilterSearch hook
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void =>
      setSearchTerm(e.target.value);

    // Behind SHOW_FILTER_METADATA_AVAILABILITY: "Specified"/"Unspecified" say
    // whether a record has a value at all, so they get their own section
    // above the values, in a fixed order, and the search doesn't hide them.
    const [availabilityTerms, valueTerms] = useMemo((): [
      FilterItem[],
      FilterTermType[],
    ] => {
      if (!SHOW_FILTER_METADATA_AVAILABILITY) {
        return [[], terms];
      }
      const [exists, values] = partition(terms, ({ term }) =>
        term.includes('_exists_'),
      );
      return [sortTerms(exists, []), values];
    }, [terms]);
    const availabilityHeadingId = useId();

    const groupedAndSorted = useMemo(
      () => groupTerms(valueTerms, selectedFilters, config?.groupBy),
      [valueTerms, config?.groupBy, selectedFilters],
    );
    // Filter the terms based on the search term
    const searchedTerms: FilterItem[] = useMemo(() => {
      if (!groupedAndSorted?.length) {
        return [];
      }
      if (!debouncedSearchTerm) {
        return groupedAndSorted;
      }
      // The Any/No options show a label chosen by term, not their own (data)
      // label, so they're matched by what they show.
      return groupedAndSorted.filter(t => {
        const label = t.term.includes('_exists_')
          ? transformCheckboxLabel({ ...t, filterName: config.name }).label
          : t.label;
        return label.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      });
    }, [groupedAndSorted, debouncedSearchTerm, config.name]);

    // Stable so the memoized list skips re-rendering on every keystroke while
    // the search term is still debouncing.
    const renderCheckbox = useCallback(
      (props: FilterItem) => (
        <Checkbox
          loading={loading}
          isUpdating={isUpdating}
          colorPalette={colorPalette}
          filterName={config.name}
          {...props}
        />
      ),
      [loading, isUpdating, colorPalette, config.name],
    );

    const isSettled = !loading && !isUpdating;
    const isEmpty = isSettled && !terms?.length;
    // Behind SHOW_FILTER_METADATA_AVAILABILITY, the message that takes the
    // values' place when there are none to show: the filter has no values, or
    // none match the search. The search box stays above it.
    const listMessage = !SHOW_FILTER_METADATA_AVAILABILITY
      ? undefined
      : isSettled && valueTerms.length === 0
      ? FILTERS_COPY.list.emptyState
      : debouncedSearchTerm &&
        valueTerms.length > 0 &&
        !searchedTerms.some(({ isHeader }) => !isHeader)
      ? FILTERS_COPY.list.searchEmptyState
      : undefined;
    const renderMessage = (text: string) => (
      <Text
        fontStyle='italic'
        color='gray.600'
        mt={1}
        mb={2}
        textAlign='center'
        fontSize='sm'
      >
        {formatText(text, { name: config.name.toLocaleLowerCase() })}
      </Text>
    );

    return (
      <>
        {/* Search through filter terms */}
        <Box p={2}>
          {isEmpty && !SHOW_FILTER_METADATA_AVAILABILITY ? (
            renderMessage(FILTERS_COPY.list.emptyState)
          ) : (
            <SearchInput
              ariaLabel={searchPlaceholder}
              placeholder={searchPlaceholder}
              maxW='unset'
              size='sm'
              value={searchTerm}
              handleChange={handleSearchChange}
              colorPalette={colorPalette}
              onClose={() => setSearchTerm('')}
            />
          )}
        </Box>
        {/* List of filters available narrowed based on search and expansion toggle */}
        <CheckboxGroup
          value={selectedFilters}
          onValueChange={handleSelectedFilters}
        >
          {availabilityTerms.length > 0 && (
            <Box role='group' aria-labelledby={availabilityHeadingId}>
              <FilterGroupHeading
                id={availabilityHeadingId}
                color='gray.700'
                fontWeight='medium'
              >
                {FILTERS_COPY.existsOptions.heading}
              </FilterGroupHeading>
              {availabilityTerms.map(term => (
                <React.Fragment key={term.term}>
                  {renderCheckbox(term)}
                </React.Fragment>
              ))}
              <Separator mx={3} my={1} />
            </Box>
          )}
          {listMessage ? (
            <Box p={2}>{renderMessage(listMessage)}</Box>
          ) : (
            <VirtualizedList items={searchedTerms}>
              {renderCheckbox}
            </VirtualizedList>
          )}
        </CheckboxGroup>
      </>
    );
  },
);
