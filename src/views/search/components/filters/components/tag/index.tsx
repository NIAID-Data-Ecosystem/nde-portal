import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  Tag,
  TagRootProps,
  Text,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import { isEqual } from 'lodash';
import React, { useEffect, useMemo, useRef } from 'react';
import { formatText, RichText } from 'src/components/rich-text';
import { SHOW_GROUPED_FILTER_TAGS } from 'src/utils/feature-flags';
import {
  APPLY_DEFAULT_DATE_PARAM,
  defaultQuery,
} from 'src/views/search/config/defaultQuery';
import { usePaginationContext } from 'src/views/search/context/pagination-context';

import { SearchResultsHeading } from '../../../search-results-header';
import FILTERS_COPY from '../../filters-copy.json';
import {
  FilterConfig,
  SelectedFilterType,
  SelectedFilterValueType,
} from '../../types';
import {
  getFacetSelection,
  OR_FILTER_KEY,
  queryFilterObject2String,
  updateFacetSelection,
} from '../../utils/query-string';
import { getFilterCriteria } from './criteria';
import { FilterLogicExplanation } from './filter-logic-explanation';
import { FilterTagGroup, REMOVE_BUTTON_ATTRIBUTE } from './filter-tag-group';
import { generateTags, groupTags } from './utils';

interface FilterTagsProps {
  filtersConfig: FilterConfig[];
  selectedFilters: SelectedFilterType;
  handleRouteUpdate: (update: Record<string, any>) => void;
  removeAllFilters: () => void;
}

export interface TagInfo {
  key: string;
  filterKey: string;
  name: string;
  value: string | SelectedFilterValueType | SelectedFilterValueType[];
  displayValue: string;
}

/**
 * Renders visual filter tags based on selected filters.
 * Users can remove individual tags or clear all filters at once.
 */

const FilterTag: React.FC<
  TagRootProps & {
    label: string;
    onRemove?: () => void;
  }
> = ({ label, onRemove, ...props }) => {
  return (
    <Tag.Root colorPalette='secondary' size='sm' variant='solid' {...props}>
      <Tag.Label>{label}</Tag.Label>
      {onRemove && (
        <Tag.EndElement>
          <Tag.CloseTrigger
            {...{ [REMOVE_BUTTON_ATTRIBUTE]: '' }}
            aria-label={formatText(FILTERS_COPY.tags.removeAriaLabel, {
              label,
            })}
            onClick={onRemove}
          />
        </Tag.EndElement>
      )}
    </Tag.Root>
  );
};
export const FilterTags: React.FC<FilterTagsProps> = React.memo(
  ({ filtersConfig, selectedFilters, handleRouteUpdate, removeAllFilters }) => {
    const { resetPagination } = usePaginationContext();
    const containerRef = useRef<HTMLDivElement>(null);
    // Position of the remove button to focus once a removal re-renders the
    // tags (see the effect below).
    const pendingFocusIndex = useRef<number | null>(null);

    // Convert filter config list to map for quick access
    const configMap = useMemo(() => {
      return Object.fromEntries(filtersConfig.map(cfg => [cfg.property, cfg]));
    }, [filtersConfig]);

    // Generate list of tags to render from selected filters
    const tags = useMemo(
      () => generateTags(selectedFilters, configMap),
      [selectedFilters, configMap],
    );

    const groups = useMemo(() => groupTags(tags), [tags]);

    const criteria = useMemo(
      () => getFilterCriteria(selectedFilters, configMap),
      [selectedFilters, configMap],
    );

    // A removed tag's button leaves the page while focused. Once the tags
    // re-render, move focus to the remove button now in its place (the next
    // tag's, or the last one's), so keyboard users can keep removing. Only
    // when focus was lost or is still in the tags, so it never pulls focus
    // from elsewhere.
    useEffect(() => {
      const index = pendingFocusIndex.current;
      pendingFocusIndex.current = null;
      const container = containerRef.current;
      if (index === null || !container) return;

      const active = document.activeElement;
      if (active && active !== document.body && !container.contains(active)) {
        return;
      }
      const buttons = container.querySelectorAll<HTMLElement>(
        `[${REMOVE_BUTTON_ATTRIBUTE}]`,
      );
      buttons[Math.min(index, buttons.length - 1)]?.focus();
    }, [tags]);

    const updateFilters = (
      filterKey: string,
      updatedFilters: SelectedFilterType,
      focusIndex: number,
    ) => {
      pendingFocusIndex.current = focusIndex;
      resetPagination();
      handleRouteUpdate({
        from: defaultQuery.from,
        filters: queryFilterObject2String(updatedFilters),
        // Removing a date value: opt out of the default range only when the date
        // filter is now empty; drop the param when other date values remain (the
        // value itself already suppresses the default).
        ...(filterKey === 'date'
          ? {
              [APPLY_DEFAULT_DATE_PARAM]:
                (updatedFilters.date?.length ?? 0) > 0 ? undefined : 'false',
            }
          : {}),
      });
    };

    // Removes a single filter value from selectedFilters and updates the route.
    // `focusIndex` is the position of the tag's remove button among all of them.
    const removeSelectedFilter = (
      filterKey: string,
      filterValue: SelectedFilterValueType | SelectedFilterValueType[],
      focusIndex: number,
    ) => {
      let updatedFilters: SelectedFilterType;

      // If filterValue is an array of 2 dates, clear all
      if (
        filterKey === 'date' &&
        Array.isArray(filterValue) &&
        filterValue.length === 2 &&
        typeof filterValue[0] === 'string' &&
        typeof filterValue[1] === 'string'
      ) {
        // Remove the entire date range, including any _exists_ filters related to date because they are not relevant if the user is clearing the date filter and will only limit the results in an unintended way if left in the filters.
        updatedFilters = {
          ...selectedFilters,
          [filterKey]: [],
        };
      } else if (filterKey === OR_FILTER_KEY) {
        // A cross-field OR group with no facet-backed tags — clear it whole.
        updatedFilters = {
          ...selectedFilters,
          [OR_FILTER_KEY]: [],
        };
      } else {
        // For other filters, remove the specific value(s). Values held in an
        // `_or` group are removed from within the group.
        updatedFilters = updateFacetSelection(
          selectedFilters,
          filterKey,
          getFacetSelection(selectedFilters, filterKey).filter(v => {
            if (Array.isArray(filterValue)) return !filterValue.includes(v);
            return !isEqual(v, filterValue);
          }),
        );
      }

      updateFilters(filterKey, updatedFilters, focusIndex);
    };

    // Clears every selection in a filter the way the filter's Clear in the
    // panel does: an empty selection through `updateFacetSelection`, which
    // also drops the filter's values from an `_or` group.
    const clearFilter = (filterKey: string, focusIndex: number) => {
      updateFilters(
        filterKey,
        updateFacetSelection(selectedFilters, filterKey, []),
        focusIndex,
      );
    };

    const clearAllFilters = () => {
      resetPagination();
      removeAllFilters();
    };

    // Don't render anything if no filters are selected
    if (!tags.length) return null;

    if (SHOW_GROUPED_FILTER_TAGS) {
      // Position of each group's first tag among all the tags.
      const groupStartIndices = groups.map((_, index) =>
        groups
          .slice(0, index)
          .reduce((count, group) => count + group.tags.length, 0),
      );

      return (
        <Box ref={containerRef} w='100%'>
          <Flex
            alignItems='center'
            justifyContent='space-between'
            gap={2}
            mb={2}
          >
            <Heading as='h2' fontSize='md' fontWeight='semibold'>
              <RichText
                text={FILTERS_COPY.tags.groupedHeading}
                values={{ count: tags.length.toLocaleString() }}
                components={{
                  count: chunks => (
                    <Text as='span' fontWeight='normal' color='gray.600'>
                      {chunks}
                    </Text>
                  ),
                }}
              />
            </Heading>
            <Button
              variant='ghost'
              size='xs'
              colorPalette='gray'
              fontWeight='semibold'
              flexShrink={0}
              onClick={clearAllFilters}
            >
              {GLOBAL_COPY.actions.clearAll}
            </Button>
          </Flex>

          <Flex flexWrap='wrap' gap={2}>
            {groups.map((group, groupIndex) => (
              <FilterTagGroup
                key={group.filterKey}
                group={group}
                onRemove={(tag, index) =>
                  removeSelectedFilter(
                    tag.filterKey,
                    tag.value,
                    groupStartIndices[groupIndex] + index,
                  )
                }
                onClear={() =>
                  clearFilter(group.filterKey, groupStartIndices[groupIndex])
                }
              />
            ))}
          </Flex>

          {/* Only once there is a combination to explain. */}
          {tags.length >= 2 && (
            <FilterLogicExplanation criteria={criteria} mt={3} />
          )}
        </Box>
      );
    }

    return (
      <Box ref={containerRef}>
        <SearchResultsHeading as='h2'>{`${FILTERS_COPY.tags.heading} `}</SearchResultsHeading>
        <HStack flexWrap='wrap' gap={1.5} py={1}>
          {/* Clear all filters button */}

          <Button
            size='2xs'
            fontSize='14px'
            onClick={clearAllFilters}
            colorPalette='secondary'
            variant='outline'
          >
            {GLOBAL_COPY.actions.clearAll}
          </Button>

          {/* Render each tag with close button */}
          {tags.map(({ key, name, value, displayValue, filterKey }, index) => (
            <FilterTag
              key={key}
              label={formatText(FILTERS_COPY.tags.valueLabel, {
                name,
                value: displayValue,
              })}
              onRemove={() => removeSelectedFilter(filterKey, value, index)}
            />
          ))}
        </HStack>
      </Box>
    );
  },
);
