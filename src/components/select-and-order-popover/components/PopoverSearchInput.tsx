import { Flex, Input } from '@chakra-ui/react';
import React from 'react';

import SELECT_AND_ORDER_POPOVER_COPY from '../select-and-order-popover-copy.json';

interface PopoverSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * Consistent search-input row used inside selectable popovers.
 */
export const PopoverSearchInput = ({
  value,
  onChange,
  placeholder = SELECT_AND_ORDER_POPOVER_COPY.searchPlaceholder,
}: PopoverSearchInputProps) => (
  <Input
    size='sm'
    placeholder={placeholder}
    value={value}
    onChange={e => onChange(e.target.value)}
  />
);
