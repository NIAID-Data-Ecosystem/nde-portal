import {
  Box,
  Button,
  ButtonGroup,
  ButtonGroupProps,
  ButtonProps,
  Icon,
  IconButton,
  IconButtonProps,
  Menu,
  Portal,
} from '@chakra-ui/react';
import React, { useRef } from 'react';
import { FaAngleDown } from 'react-icons/fa6';
import { UnionTypes } from 'src/components/advanced-search/types';

export interface DropdownButtonProps extends ButtonGroupProps {
  /**
   * Accessible name of the main button. Leave it out to name the button by its
   * visible text (the selected option, or the placeholder), which a different
   * name would contradict.
   */
  ariaLabel?: string;
  /** Accessible name of the button that opens the options. */
  menuAriaLabel: string;
  type?: ButtonProps['type'];
  selectedOption: DropdownButtonProps['options'][number]['value'];
  setSelectedOption: (
    arg: DropdownButtonProps['options'][number]['value'],
  ) => void;
  options: {
    name: string;
    value: UnionTypes | '';
    /** Style props for the option's menu item. */
    props: Omit<Menu.ItemProps, 'value'>;
  }[];
  iconButtonProps?: IconButtonProps;
  placeholder?: string;
  disabled?: ButtonProps['disabled'];
}

export const DropdownButton: React.FC<DropdownButtonProps> = ({
  ariaLabel,
  menuAriaLabel,
  size,
  colorPalette = 'primary',
  disabled,
  type,
  selectedOption,
  setSelectedOption,
  placeholder,
  height,
  options,
  ...props
}) => {
  // The options open below the whole group, as wide as it.
  const groupRef = useRef<HTMLDivElement>(null);
  const hasOptions = options.length > 0;
  return (
    /*
    A menu, so the options can be reached and picked by keyboard, and the
    toggle reports whether it's open. It opens on click, Enter, Space or the
    arrow keys, not on hover: opening moves focus into the menu. The root goes
    outside the group, which styles only its direct children as attached.
    */
    <Menu.Root
      positioning={{
        placement: 'bottom-end',
        gutter: 0,
        sameWidth: true,
        getAnchorRect: () => groupRef.current?.getBoundingClientRect() ?? null,
      }}
      onSelect={({ value }) =>
        setSelectedOption(
          value as DropdownButtonProps['options'][number]['value'],
        )
      }
    >
      <Box height={height}>
        <ButtonGroup
          ref={groupRef}
          attached
          variant='solid'
          size={size}
          colorPalette={colorPalette}
          height={height}
          {...props}
        >
          <Button
            aria-label={ariaLabel}
            type={type}
            height={height}
            _focus={{ boxShadow: 'none' }}
            disabled={disabled}
          >
            {selectedOption || placeholder}
          </Button>
          {hasOptions && (
            <Menu.Trigger asChild>
              <IconButton
                height={height}
                aria-label={menuAriaLabel}
                alignItems='center'
                bg={`${colorPalette}.400`}
                _hover={{
                  bg: `${colorPalette}.600`,
                }}
                _focus={{ boxShadow: 'none' }}
                {...props.iconButtonProps}
              >
                <Icon as={FaAngleDown} />
              </IconButton>
            </Menu.Trigger>
          )}
        </ButtonGroup>
      </Box>
      {/* Portalled so the query builder's tree items cannot clip it. */}
      {hasOptions && (
        <Portal>
          <Menu.Positioner>
            <Menu.Content
              minW='unset'
              p={0}
              borderRadius='semi'
              overflow='hidden'
              boxShadow='base'
              bg='white'
            >
              {options.map(option => (
                <Menu.Item
                  key={option.value}
                  value={option.value}
                  px={4}
                  py={1}
                  mt={0.5}
                  borderRadius={0}
                  bg={`${colorPalette}.500`}
                  cursor='pointer'
                  color='white'
                  whiteSpace='nowrap'
                  userSelect='none'
                  _hover={{ bg: `${colorPalette}.400` }}
                  fontWeight='medium'
                  {...option.props}
                  // Keyboard highlight looks like hover.
                  _highlighted={
                    option.props._hover ?? { bg: `${colorPalette}.400` }
                  }
                >
                  {option.name}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      )}
    </Menu.Root>
  );
};
