import { Text } from '@chakra-ui/react';
import React from 'react';

import SELECT_AND_ORDER_POPOVER_COPY from '../select-and-order-popover-copy.json';

interface PopoverEmptyStateProps {
  message?: string;
}

/**
 * Shown when a search term matches no items.
 */
export const PopoverEmptyState = ({
  message = SELECT_AND_ORDER_POPOVER_COPY.noItemsFound,
}: PopoverEmptyStateProps) => (
  <Text fontSize='sm' color='gray.600' px={3} py={2}>
    {message}
  </Text>
);
