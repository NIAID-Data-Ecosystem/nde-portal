import {
  Button,
  ButtonProps,
  CloseButton,
  Flex,
  Icon,
  Popover,
  PopoverContentProps,
  Portal,
  Separator,
  Text,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import React, { useEffect, useMemo } from 'react';
import { FaSliders } from 'react-icons/fa6';

import { usePopoverSearch } from '../hooks/usePopoverSearch';
import { useSelectableList } from '../hooks/useSelectableList';
import SELECT_AND_ORDER_POPOVER_COPY from '../select-and-order-popover-copy.json';
import type { PopoverItem } from '../types';
import { PopoverSearchInput } from './PopoverSearchInput';
import { PopoverSelectableList } from './PopoverSelectableList';
import { PopoverSelectAll } from './PopoverSelectAll';

export interface SelectAndSortPopoverCopy {
  /** Trigger button label. Default: 'Customize'. */
  button?: string;
  /** Popover header title. Default: 'Customize'. */
  header?: string;
  /** Subtitle below the header. Default: 'Select items to display.'. */
  description?: string;
  /** Search-input placeholder. Default: 'Search'. */
  searchPlaceholder?: string;
  /** Empty-state message. Default: 'No items found'. */
  noItemsFound?: string;
  /** Select-all button label. Default: 'Select All'. */
  selectAll?: string;
  /** Clear-all button label. Default: 'Clear All' (global.json). */
  clearAll?: string;
}

/** Presentation options shared by the stateful popover and the controlled view. */
interface SelectAndSortPopoverDisplayProps {
  /** Override any of the default UI strings. */
  copy?: SelectAndSortPopoverCopy;

  /** Show the `(selected/total)` count next to the trigger label. Default: true. */
  showCount?: boolean;

  /** Show the search input inside the popover. Default: true. */
  showSearch?: boolean;

  /** Show the select-all/clear-all toggle. Default: true. */
  showSelectAll?: boolean;

  /**
   * Force grouped or flat rendering. When omitted, grouping is auto-detected
   * from whether any item carries a `groupKey`.
   */
  enableGrouping?: boolean;

  /** Override props on the trigger button (color scheme, size, layout, etc.). */
  triggerProps?: Omit<ButtonProps, 'children'>;

  /** Forwarded to Chakra's `Popover`. */
  popoverProps?: Omit<Popover.RootProps, 'children'>;

  /** Forwarded to Chakra's `PopoverContent` (sizing, etc.). */
  popoverContentProps?: PopoverContentProps;

  /** Max height of the scrollable list area. Defaults to PopoverSelectableList's default. */
  maxListHeight?: string;
}

export interface SelectAndSortPopoverViewProps
  extends SelectAndSortPopoverDisplayProps {
  /** Items to display, already in display order. */
  items: PopoverItem[];
  selectedIds: string[];
  /** IDs that cannot be deselected and (when ordering) stay pinned at top. */
  requiredIds?: string[];
  /**
   * IDs restored by "Clear All". Labelled "(shown by default)" but stay
   * individually checkable and movable.
   */
  fallbackIds?: string[];
  /** Enables drag-and-drop and up/down reordering. */
  enableOrdering?: boolean;
  onCheck: (id: string, checked: boolean) => void;
  onToggleAll: () => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onDragEnd?: (event: {
    active: { id: string | number };
    over: { id: string | number } | null;
  }) => void;
  /** Extra controls rendered below the list (e.g. pinning, reset). */
  footer?: React.ReactNode;
}

// The feature's copy file, select-and-order-popover-copy.json, plus the
// app-wide "Clear All" from global.json.
const DEFAULT_COPY: Required<SelectAndSortPopoverCopy> = {
  button: SELECT_AND_ORDER_POPOVER_COPY.button,
  header: SELECT_AND_ORDER_POPOVER_COPY.header,
  description: SELECT_AND_ORDER_POPOVER_COPY.description,
  searchPlaceholder: SELECT_AND_ORDER_POPOVER_COPY.searchPlaceholder,
  noItemsFound: SELECT_AND_ORDER_POPOVER_COPY.noItemsFound,
  selectAll: SELECT_AND_ORDER_POPOVER_COPY.selectAll,
  clearAll: GLOBAL_COPY.actions.clearAll,
};

/**
 * The popover shell, fully controlled: it renders the given selection and
 * order and reports changes, but owns no state beyond its search box. Used by
 * `SelectAndSortPopover` (which persists its own state) and by the shared
 * table's `ColumnCustomizer` (whose state lives in `useColumnPreferences`).
 */
export const SelectAndSortPopoverView = ({
  items,
  selectedIds,
  requiredIds = [],
  fallbackIds = [],
  enableOrdering = false,
  enableGrouping,
  onCheck,
  onToggleAll,
  onMoveUp,
  onMoveDown,
  onDragEnd,
  footer,
  copy: copyOverrides,
  showCount = true,
  showSearch = true,
  showSelectAll = true,
  triggerProps,
  popoverProps,
  popoverContentProps,
  maxListHeight,
}: SelectAndSortPopoverViewProps) => {
  const copy = { ...DEFAULT_COPY, ...copyOverrides };

  // Auto-detect grouping unless explicitly overridden.
  const useGrouping = enableGrouping ?? items.some(i => Boolean(i.groupKey));

  const {
    searchTerm,
    setSearchTerm,
    isSearching,
    filteredItems,
    filteredGroups,
  } = usePopoverSearch({ items });

  const selectedCount = selectedIds.length;
  const totalCount = items.length;
  const allSelected = selectedCount === totalCount;
  const orderedIds = useMemo(
    () => (enableOrdering ? items.map(i => i.id) : undefined),
    [enableOrdering, items],
  );

  return (
    <Popover.Root
      lazyMount
      {...popoverProps}
      positioning={{
        placement: 'bottom-end',
      }}
    >
      <Popover.Trigger asChild>
        {/*
          The visible label is hidden below `sm`, which would otherwise leave an
          icon-only button with no accessible name on mobile. The count is
          folded in so the label still conveys everything the visible content
          does. Declared before triggerProps so a caller can override it.
        */}
        <Button
          colorPalette='primary'
          variant='outline'
          size='sm'
          aria-label={
            showCount
              ? `${copy.button} (${selectedCount}/${totalCount})`
              : copy.button
          }
          {...triggerProps}
        >
          <Icon as={FaSliders} boxSize={3.5} />
          <Text
            as='span'
            color='inherit'
            display={{ base: 'none', sm: 'inline' }}
          >
            {copy.button}
          </Text>
          {showCount ? ` (${selectedCount}/${totalCount})` : ''}
        </Button>
      </Popover.Trigger>
      {/*
        Portalled so the panel escapes any `overflow: hidden` ancestor (e.g. the
        search filters accordion), which otherwise clips and offsets it.
      */}
      <Portal>
        <Popover.Positioner>
          {/*
            Named explicitly: zag only looks for Popover.Title when the machine
            starts, and under `lazyMount` the title isn't mounted yet, so it
            never sets `aria-labelledby`.
          */}
          <Popover.Content
            minW='280px'
            maxW='320px'
            aria-label={copy.header}
            {...popoverContentProps}
          >
            <Popover.Arrow />

            {/*
              v3's popover recipe caps Content at `--available-height` but
              leaves it `overflow: visible`, so an unconstrained Body spills
              its last rows outside the panel. Make the Body the scroll box.
            */}
            <Popover.Header>
              <Flex>
                <Flex flexDirection='column' flex={1}>
                  <Popover.Title fontWeight='semibold'>
                    {copy.header}
                  </Popover.Title>
                  <Text fontSize='sm' fontWeight='normal'>
                    {copy.description}
                  </Text>
                </Flex>
                <Popover.CloseTrigger asChild>
                  <CloseButton size='xs' />
                </Popover.CloseTrigger>
              </Flex>
              {showSelectAll && (
                <PopoverSelectAll
                  allSelected={allSelected}
                  totalCount={totalCount}
                  onToggle={onToggleAll}
                  selectAllLabel={copy.selectAll}
                  clearAllLabel={copy.clearAll}
                />
              )}
            </Popover.Header>
            <Separator />
            <Popover.Body overflowY='auto'>
              {showSearch && (
                <PopoverSearchInput
                  value={searchTerm}
                  onChange={setSearchTerm}
                  placeholder={copy.searchPlaceholder}
                />
              )}

              <PopoverSelectableList
                items={filteredItems}
                groups={useGrouping ? filteredGroups : undefined}
                selectedIds={selectedIds}
                requiredIds={requiredIds}
                fallbackIds={fallbackIds}
                enableOrdering={enableOrdering}
                isSearching={isSearching}
                orderedIds={orderedIds}
                onCheck={onCheck}
                onMoveUp={onMoveUp}
                onMoveDown={onMoveDown}
                onDragEnd={onDragEnd}
                emptyMessage={copy.noItemsFound}
                maxHeight={maxListHeight}
              />
            </Popover.Body>
            {footer && (
              <>
                <Separator />
                <Popover.Footer py={2} px={3}>
                  {footer}
                </Popover.Footer>
              </>
            )}
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
};

export interface SelectAndSortPopoverProps
  extends SelectAndSortPopoverDisplayProps {
  /** Items to display. Set `groupKey` on items to enable grouped rendering. */
  items: PopoverItem[];

  /**
   * localStorage key for persisting selection. Pass `null` to opt out of
   * persistence.
   */
  storageKeyVisible: string | null;

  /**
   * localStorage key for persisting order. Required only when
   * `enableOrdering` is true. Pass `null` to opt out of persistence.
   */
  storageKeyOrder?: string | null;

  /** IDs selected by default when no persisted value exists. Defaults to all IDs. */
  defaultVisibleIds?: string[];

  /** IDs that cannot be deselected and (when ordering) stay pinned at top. */
  requiredIds?: readonly string[];

  /** Enables drag-and-drop and up/down reordering. Default: false. */
  enableOrdering?: boolean;

  /** Called whenever the visible-IDs set changes. */
  onVisibleChange?: (visibleIds: string[]) => void;

  /** Called whenever the display order changes. Only fires when ordering is enabled. */
  onOrderChange?: (orderedIds: string[]) => void;
}

/**
 * Generic popover for selecting (and optionally reordering) a set of items,
 * persisting its own state to localStorage. Used by the search-filters
 * customization popover. Wrap with a context-specific component to pre-fill
 * storage keys, copy, and defaults.
 */
export const SelectAndSortPopover = ({
  items,
  storageKeyVisible,
  storageKeyOrder,
  defaultVisibleIds,
  requiredIds = [],
  enableOrdering = false,
  onVisibleChange,
  onOrderChange,
  ...displayProps
}: SelectAndSortPopoverProps) => {
  const {
    selectedIds,
    order,
    isReady,
    toggle,
    toggleAll,
    moveUp,
    moveDown,
    handleDragEnd,
  } = useSelectableList({
    items,
    requiredIds: requiredIds as string[],
    enableOrdering,
    storageKeyVisible,
    storageKeyOrder,
    defaultVisibleIds,
  });

  // Notify parent when visibility changes.
  useEffect(() => {
    if (!isReady) return;
    onVisibleChange?.(selectedIds);
  }, [selectedIds, isReady, onVisibleChange]);

  // Notify parent when order changes (ordering mode only).
  useEffect(() => {
    if (!isReady || !order) return;
    onOrderChange?.(order);
  }, [order, isReady, onOrderChange]);

  // When ordering is enabled, render items in their current order so search
  // filtering preserves that order.
  const orderedItems = useMemo<PopoverItem[]>(() => {
    if (!order) return items;
    return order
      .map(id => items.find(i => i.id === id))
      .filter((i): i is PopoverItem => Boolean(i));
  }, [order, items]);

  return (
    <SelectAndSortPopoverView
      {...displayProps}
      items={orderedItems}
      selectedIds={selectedIds}
      requiredIds={requiredIds as string[]}
      enableOrdering={enableOrdering}
      onCheck={toggle}
      onToggleAll={toggleAll}
      onMoveUp={moveUp}
      onMoveDown={moveDown}
      onDragEnd={handleDragEnd}
    />
  );
};
