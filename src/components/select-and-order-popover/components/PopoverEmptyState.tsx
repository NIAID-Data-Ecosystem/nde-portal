import { Text } from '@chakra-ui/react';
import SHARED_COPY from 'configs/content/shared.json';
import React from 'react';

interface PopoverEmptyStateProps {
  message?: string;
}

/**
 * Shown when a search term matches no items.
 */
export const PopoverEmptyState = ({
  message = SHARED_COPY.selectAndOrderPopover.noItemsFound,
}: PopoverEmptyStateProps) => (
  <Text fontSize='sm' color='gray.600' px={3} py={2}>
    {message}
  </Text>
);
