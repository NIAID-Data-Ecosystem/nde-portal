import React, { useMemo } from 'react';
import { SelectAndSortPopover } from 'src/components/select-and-order-popover';

import FILTERS_COPY from '../../filters-copy.json';
import { FilterConfig } from '../../types';

const CUSTOM_VISIBLE_FILTERS_STORAGE_KEY = 'search-visible-filters';

interface CustomizeFiltersPopoverProps {
  filtersList: FilterConfig[];
  onVisibleFiltersChange?: (visibleFilterIds: string[]) => void;
}

/**
 * Search-filters wrapper around the generic SelectAndSortPopover. Maps
 * `FilterConfig.category` to its display name as `groupKey`, so filters
 * render under their category headings.
 */
export const CustomizeFiltersPopover = ({
  filtersList,
  onVisibleFiltersChange,
}: CustomizeFiltersPopoverProps) => {
  const items = useMemo(
    () =>
      filtersList.map(f => ({
        id: f.id,
        title: f.name,
        groupKey: FILTERS_COPY.categories[f.category],
      })),
    [filtersList],
  );

  return (
    <SelectAndSortPopover
      items={items}
      storageKeyVisible={CUSTOM_VISIBLE_FILTERS_STORAGE_KEY}
      onVisibleChange={onVisibleFiltersChange}
      showCount={false}
      maxListHeight='16rem'
      copy={{
        button: FILTERS_COPY.sidebar.customize.button,
        header: FILTERS_COPY.sidebar.customize.header,
        description: FILTERS_COPY.sidebar.customize.description,
        searchPlaceholder: FILTERS_COPY.sidebar.customize.searchPlaceholder,
        noItemsFound: FILTERS_COPY.sidebar.customize.noItemsFound,
      }}
      triggerProps={{ colorPalette: 'gray', flex: 1 }}
    />
  );
};
