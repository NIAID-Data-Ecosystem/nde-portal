import { Checkbox, Flex, Icon, IconButton, Text } from '@chakra-ui/react';
import { useSortable } from '@dnd-kit/sortable';
import SHARED_COPY from 'configs/content/shared.json';
import React from 'react';
import { FaAngleDown, FaAngleUp, FaGripVertical } from 'react-icons/fa6';
import { formatText } from 'src/components/rich-text';

import Tooltip from '../../tooltip';
import { PopoverItem } from '../types';

interface PopoverListItemProps {
  item: PopoverItem;
  isChecked: boolean;
  /** When true the item is always checked and cannot be reordered. */
  isRequired?: boolean;
  /**
   * When true, the item is only restored as a fallback when the visible
   * set would otherwise be empty (e.g., after "Clear all"). Unlike
   * `isRequired`, the checkbox/drag stay fully enabled: this only adds a
   * "(shown by default)" label so users understand why it reappears.
   */
  isFallback?: boolean;
  /** Whether to show the drag handle and up/down arrows. */
  enableOrdering?: boolean;
  /** Whether a search is currently active (disables drag while searching). */
  isSearching?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onCheck: (id: string, checked: boolean) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
}

/**
 * A single row inside a selectable (and optionally orderable) popover list.
 */
export const PopoverListItem = ({
  item,
  isChecked,
  isRequired = false,
  isFallback = false,
  enableOrdering = false,
  isSearching = false,
  isFirst = false,
  isLast = false,
  onCheck,
  onMoveUp,
  onMoveDown,
}: PopoverListItemProps) => {
  const dragDisabled = isRequired || isSearching || !enableOrdering;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: dragDisabled });

  const style: React.CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0) scaleX(${transform.scaleX}) scaleY(${transform.scaleY})`
      : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
    position: 'relative',
  };

  const dragTooltip = isRequired
    ? SHARED_COPY.selectAndOrderPopover.item.dragTooltip.required
    : isSearching
    ? SHARED_COPY.selectAndOrderPopover.item.dragTooltip.searching
    : SHARED_COPY.selectAndOrderPopover.item.dragTooltip.default;

  return (
    <Flex
      ref={setNodeRef}
      style={style}
      align='center'
      px={2}
      py={0.5}
      borderRadius='sm'
      gap={1}
      _hover={{ bg: isRequired ? undefined : 'secondary.50' }}
      bg={isDragging ? 'secondary.50' : undefined}
      role='group'
    >
      {/* Drag handle, which is rendered only when ordering is enabled */}
      {enableOrdering && (
        <Tooltip
          content={dragTooltip}
          openDelay={400}
          positioning={{
            placement: 'left',
          }}
        >
          <Flex
            {...(dragDisabled ? {} : { ...attributes, ...listeners })}
            // dnd-kit makes the handle a button; it needs a name of its own.
            aria-label={
              dragDisabled
                ? undefined
                : formatText(
                    SHARED_COPY.selectAndOrderPopover.item.reorderAriaLabel,
                    { title: item.title },
                  )
            }
            cursor={dragDisabled ? 'not-allowed' : 'grab'}
            color={dragDisabled ? 'gray.300' : 'gray.400'}
            _hover={{ color: dragDisabled ? 'gray.300' : 'gray.600' }}
            align='center'
            px={0.5}
            flexShrink={0}
          >
            <Icon as={FaGripVertical} boxSize={3} />
          </Flex>
        </Tooltip>
      )}
      {/* Checkbox */}
      <Checkbox.Root
        value={item.id}
        disabled={isRequired}
        checked={isChecked}
        onCheckedChange={e => onCheck(item.id, !!e.checked)}
        flex={1}
        minW={0}
        size='sm'
        variant='solid'
        colorPalette='blue'
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <Checkbox.Label>
          <Text
            ml={1}
            fontSize='xs'
            lineClamp={1}
            title={
              isFallback
                ? formatText(
                    SHARED_COPY.selectAndOrderPopover.item.titleShownByDefault,
                    { title: item.title },
                  )
                : item.title
            }
          >
            {item.title}
            {isFallback && (
              <Text as='span' color='gray.600' fontWeight='normal'>
                {' '}
                {SHARED_COPY.selectAndOrderPopover.item.shownByDefault}
              </Text>
            )}
          </Text>
        </Checkbox.Label>
      </Checkbox.Root>
      {/* Up/down buttons, which is rendered only when ordering is enabled and not searching */}
      {enableOrdering && !isSearching && (
        <Flex
          py={0.5}
          gap={0.5}
          flexShrink={0}
          alignItems='center'
          opacity={0}
          _hover={{ opacity: isRequired ? 0 : 1 }}
          // Keyboard users tab onto these buttons, so they must show on focus
          // too, not only on pointer hover.
          _focusWithin={{ opacity: isRequired ? 0 : 1 }}
          transition='opacity 0.15s'
        >
          <IconButton
            aria-label={formatText(
              SHARED_COPY.selectAndOrderPopover.item.moveUpAriaLabel,
              { title: item.title },
            )}
            size='2xs'
            variant='ghost'
            colorPalette='blue'
            disabled={isRequired || isFirst}
            onClick={() => onMoveUp?.(item.id)}
          >
            <FaAngleUp />
          </IconButton>
          <IconButton
            aria-label={formatText(
              SHARED_COPY.selectAndOrderPopover.item.moveDownAriaLabel,
              {
                title: item.title,
              },
            )}
            size='2xs'
            variant='ghost'
            colorPalette='blue'
            disabled={isRequired || isLast}
            onClick={() => onMoveDown?.(item.id)}
          >
            <FaAngleDown />
          </IconButton>
        </Flex>
      )}
    </Flex>
  );
};
