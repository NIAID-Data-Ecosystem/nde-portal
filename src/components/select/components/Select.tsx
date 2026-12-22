import { Box, Button, ButtonProps, UseDisclosureProps } from '@chakra-ui/react';
import React, { useRef } from 'react';
import { FaAngleDown } from 'react-icons/fa6';
import { useOnClickOutside } from 'usehooks-ts';

interface SelectWrapperProps
  extends Pick<UseDisclosureProps, 'open' | 'onClose'> {
  /** Called alongside `onClose` when the user clicks outside the select. */
  handleOnClickOutside?: () => void;
  /** The trigger, rendered above the dropdown list. */
  children: React.ReactNode;
  /** The dropdown list, only rendered while `open`. */
  renderList: () => React.ReactNode;
}

export const SelectWrapper = ({
  children,
  handleOnClickOutside,
  open,
  onClose,
  renderList,
}: SelectWrapperProps) => {
  const ref = useRef<HTMLDivElement>(null);

  // usehooks-ts 3.1.1 types this ref as non-nullable (pre-React 19 types);
  // the hook handles a null `current`.
  useOnClickOutside(ref as React.RefObject<HTMLDivElement>, () => {
    handleOnClickOutside?.();
    onClose?.();
  });

  return (
    <Box ref={ref} position='relative' mr={1}>
      {children}
      {open && renderList()}
    </Box>
  );
};

interface SelectWithButtonProps
  extends ButtonProps,
    Omit<SelectWrapperProps, 'renderList' | 'children'> {
  id: string;
  onToggle: () => void;
  label: string;
}

/** A `SelectWrapper` whose trigger is a button labelled with `name`. */
export const SelectWithButton = ({
  children,
  handleOnClickOutside,
  open,
  onToggle,
  onClose,
  label,
  ...props
}: SelectWithButtonProps) => (
  <SelectWrapper
    handleOnClickOutside={handleOnClickOutside}
    open={open}
    onClose={onClose}
    renderList={() => children}
  >
    <Button onClick={onToggle} {...props}>
      {label}
      <FaAngleDown />
    </Button>
  </SelectWrapper>
);
