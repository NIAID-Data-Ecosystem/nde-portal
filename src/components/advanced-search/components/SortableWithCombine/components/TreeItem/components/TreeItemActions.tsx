import { Flex, Icon } from '@chakra-ui/react';
import { UniqueIdentifier } from '@dnd-kit/core';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import React, { useMemo } from 'react';
import { FaAngleDown, FaRegPenToSquare } from 'react-icons/fa6';
import { formatText } from 'src/components/rich-text';

import { TreeItemComponentProps } from '..';
import { Action, Handle, Remove } from './Actions';

const ITEM_COPY = ADVANCED_SEARCH_COPY.queryBuilder.item;

interface TreeItemActionsProps
  extends Pick<
    TreeItemComponentProps,
    'clone' | 'collapsed' | 'handleProps' | 'id' | 'onCollapse' | 'onRemove'
  > {
  children?: React.ReactNode;
  /** Plain-text name of the item, which names each of its buttons. */
  label: string;
  onUpdate?: (id: UniqueIdentifier) => void;
}

export const TreeItemActions = React.memo(
  ({
    children,
    clone,
    collapsed,
    handleProps,
    id,
    label,
    onCollapse,
    onRemove,
    onUpdate,
  }: TreeItemActionsProps) => {
    const values = { item: label };
    const collapseIcon = useMemo(
      () => (
        <Icon
          as={FaAngleDown}
          boxSize={3}
          transition='transform 250ms ease'
          transform={collapsed ? `rotate(-90deg)` : `rotate(0deg)`}
        />
      ),
      [collapsed],
    );

    return (
      <Flex className='actions' flex={1}>
        {/* Drag handle used to move item */}
        <Handle
          {...handleProps}
          aria-label={formatText(ITEM_COPY.dragAriaLabel, values)}
          className='tree-item-handle'
          color='text.placeholder'
        />
        {/* Collapse children items */}
        {!clone && onCollapse && (
          <Action
            id={id}
            aria-label={formatText(ITEM_COPY.collapseAriaLabel, values)}
            aria-expanded={!collapsed}
            handleClick={onCollapse}
            colorPalette='gray'
            variant='ghost'
            color='text.placeholder'
            mx={1}
          >
            {collapseIcon}
          </Action>
        )}
        <Flex flex={1}>{children}</Flex>
        {!clone && onUpdate && (
          <Action
            id={id}
            aria-label={formatText(ITEM_COPY.editAriaLabel, values)}
            handleClick={onUpdate}
            colorPalette='gray'
            variant='ghost'
            color='text.placeholder'
            mx={1}
          >
            <FaRegPenToSquare />
          </Action>
        )}
        {/* Button to delete item. */}
        {!clone && onRemove && (
          <Remove
            id={id}
            className='remove'
            handleClick={onRemove}
            aria-label={formatText(ITEM_COPY.removeAriaLabel, values)}
          />
        )}
      </Flex>
    );
  },
);
