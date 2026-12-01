import { Flex, Input } from '@chakra-ui/react';
import SHARED_COPY from 'configs/content/shared.json';
import React from 'react';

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
  placeholder = SHARED_COPY.selectAndOrderPopover.searchPlaceholder,
}: PopoverSearchInputProps) => (
  <Input
    size='sm'
    placeholder={placeholder}
    value={value}
    onChange={e => onChange(e.target.value)}
  />
);
