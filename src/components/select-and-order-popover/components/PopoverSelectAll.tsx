import { Button, Flex } from '@chakra-ui/react';
import React from 'react';

import SELECT_AND_ORDER_POPOVER_COPY from '../select-and-order-popover-copy.json';

interface PopoverSelectAllProps {
  allSelected: boolean;
  totalCount: number;
  onToggle: () => void;
  selectAllLabel?: string;
  clearAllLabel?: string;
}

/**
 * "Select All (N)" / "Clear all" toggle rendered in the popover
 * header.
 */
export const PopoverSelectAll = ({
  allSelected,
  totalCount,
  onToggle,
  selectAllLabel = SELECT_AND_ORDER_POPOVER_COPY.selectAll,
  clearAllLabel = SELECT_AND_ORDER_POPOVER_COPY.clearAll,
}: PopoverSelectAllProps) => (
  <Flex justifyContent='flex-end' mt={1}>
    <Button
      size='xs'
      variant='plain'
      underline
      colorPalette='black'
      onClick={onToggle}
    >
      {allSelected ? clearAllLabel : `${selectAllLabel} (${totalCount})`}
    </Button>
  </Flex>
);
