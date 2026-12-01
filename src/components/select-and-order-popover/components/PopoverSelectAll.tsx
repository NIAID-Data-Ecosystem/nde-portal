import { Button, Flex } from '@chakra-ui/react';
import SHARED_COPY from 'configs/content/shared.json';
import React from 'react';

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
  selectAllLabel = SHARED_COPY.selectAndOrderPopover.selectAll,
  clearAllLabel = SHARED_COPY.selectAndOrderPopover.clearAll,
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
