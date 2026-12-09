import {
  ColorPalette,
  Flex,
  HStack,
  IconButton,
  IconButtonProps,
  NativeSelect,
  Span,
  Stack,
  StackProps,
  StackSeparator,
  TableRootProps,
  Text,
  useSlotRecipe,
} from '@chakra-ui/react';
import React from 'react';
import {
  FaAngleLeft,
  FaAngleRight,
  FaAnglesLeft,
  FaAnglesRight,
} from 'react-icons/fa6';
import { PageCombobox } from 'src/components/page-combobox';
import { formatText, pluralForm } from 'src/components/rich-text';

import TABLE_COPY from '../table-copy.json';

const COPY = TABLE_COPY.pagination;

/** The table recipe's size scale, without the `ConditionalValue` wrapper. */
type TableSize = NonNullable<Extract<TableRootProps['size'], string>>;

// Based on NIAID's Table Styles
// https://designsystem.niaid.nih.gov/components/atoms

// Format number with thousands separator
const formatNumber = (number: number, separator = ',') => {
  return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);
};

export interface TablePaginationProps extends StackProps {
  /**
   * Total number of data.
   */
  total: number;

  /**
   * Number of rows to display on each page.
   */
  size: number;

  /**
   * Update the number of rows to display
   */
  setSize: (n: number) => void;

  /**
   * Page number on which to start.
   */
  from: number;

  /**
   * Update page number on which to start.
   */
  setFrom: (n: number) => void;

  /**
   * Color palette for table. Defaults to gray.
   */
  colorPalette?: ColorPalette;

  /**
   * Options for number of rows to show per page.
   */
  pageSizeOptions: number[];

  /**
   * Optional setting for when the number of pages to display is different than the total number of results. (i.e. more than 10 000)
   */
  numPages?: number;

  /**
   * Loading state for loading indicator.
   */
  loading?: boolean;

  /**
   * The size of the select menus and buttons, following the table recipe's
   * scale (`sm` by default). (`size` is taken by the number of rows per page.)
   */
  styleSize?: TableSize;
}

/*
Table size → the size of the "rows per page" select, the page combobox and the
arrow buttons, one step down so they sit inside the pagination bar. All three
share this scale, with matching heights at each step, so one value sizes them
and keeps the row level.
*/
const SELECT_SIZE = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
} as const satisfies Record<TableSize, 'xs' | 'sm' | 'md'>;

/*
Declared at module level, not inside TablePagination: a component defined
during render is a new type on every render, so React remounted all four
buttons on each page change and keyboard focus fell back to <body>.
*/
const ArrowButton = ({
  ariaLabel,
  icon,
  disabled,
  handleClick,
  size,
  colorPalette,
}: {
  ariaLabel: string;
  icon: React.ReactElement;
  disabled: boolean;
  handleClick: () => void;
  size?: IconButtonProps['size'];
  colorPalette: ColorPalette;
}) => {
  return (
    <IconButton
      colorPalette={colorPalette}
      size={size}
      aria-label={ariaLabel}
      variant='outline'
      bg='white'
      _hover={{ bg: 'colorPalette.subtle' }}
      disabled={disabled}
      onClick={handleClick}
      mx={0.5}
      display={['none', 'flex']}
    >
      {icon}
    </IconButton>
  );
};

export const TablePagination: React.FC<TablePaginationProps> = ({
  total,
  size,
  setSize,
  from,
  setFrom,
  pageSizeOptions,
  colorPalette = 'gray',
  loading,
  numPages: totalPages,
  styleSize = 'sm',
  ...props
}) => {
  // `pagination` is not part of Chakra's table anatomy — see
  // src/theme/slot-recipes/table-shell.slot-recipe.ts.
  const recipe = useSlotRecipe({ key: 'tableShell' });
  const styles = recipe();

  const selectSize = SELECT_SIZE[styleSize];
  const numPages =
    totalPages !== undefined ? totalPages : Math.ceil(total / size);
  // When every item fits on one page even at the smallest option, no choice
  // changes what is shown. Keyed to the smallest option rather than the
  // current `size`, so picking a larger size never locks out the smaller ones.
  const isPageSizeDisabled = total <= Math.min(...pageSizeOptions);

  return (
    <Stack
      colorPalette={colorPalette}
      css={styles.pagination}
      alignItems='center'
      gap={0}
      {...props}
    >
      <Flex
        p={2}
        bg='bg.alt'
        w='100%'
        justifyContent='space-between'
        // On mobile the controls stack, each spanning the full width.
        alignItems={['stretch', 'center']}
        flexDirection={['column', 'row']}
      >
        {/* Select options for displaying per page rows */}
        <Flex pb={[4, 0]} flex={[1, 'unset']} flexDirection={['column', 'row']}>
          <Text fontSize='sm'>{COPY.rowsPerPage} </Text>

          <NativeSelect.Root
            disabled={isPageSizeDisabled}
            flexShrink={0}
            mx={[0, 2]}
            size={selectSize}
            width={['100%', '5rem']}
          >
            <NativeSelect.Field
              value={size}
              onChange={e => {
                setSize(+e.currentTarget.value);
                setFrom(0);
              }}
              cursor='pointer'
              bg='white'
              aria-label={COPY.rowsPerPageAriaLabel}
            >
              {pageSizeOptions.map((pageSizeOption, i) => {
                return (
                  <option key={i} value={pageSizeOption}>
                    {pageSizeOption}
                  </option>
                );
              })}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Flex>

        {/* Navigation for pages. */}
        <Flex
          flex={[1, 'unset']}
          flexDirection={['column', 'row']}
          alignItems={['stretch', 'center']}
        >
          {/*
          Stacked on mobile, with the arrows hidden, the combobox is a bare
          number without this. On desktop it sits between the arrows, which
          say what it is.
          */}
          <Text fontSize='sm' hideFrom='sm'>
            {COPY.page}
          </Text>
          <ArrowButton
            icon={<FaAnglesLeft />}
            ariaLabel={COPY.firstPageAriaLabel}
            disabled={from === 0}
            handleClick={() => setFrom(0)}
            size={selectSize}
            colorPalette={colorPalette}
          />
          <ArrowButton
            icon={<FaAngleLeft />}
            ariaLabel={COPY.previousPageAriaLabel}
            disabled={from === 0}
            handleClick={() => setFrom(from - 1)}
            size={selectSize}
            colorPalette={colorPalette}
          />
          {/*
          `from` is a 0-based page index here, while PageCombobox works in
          1-based page numbers, so both directions convert at this boundary.
          */}
          <PageCombobox
            // Matches the white "rows per page" select beside it on `bg.alt`.
            inputProps={{ bg: 'white' }}
            mx={[0, 4]}
            // Directly under its label on mobile, matching the select.
            mb={[2, 0]}
            onPageChange={page => setFrom(page - 1)}
            page={from + 1}
            size={selectSize}
            totalPages={numPages}
            width={['100%', '5rem']}
          />
          <ArrowButton
            icon={<FaAngleRight />}
            ariaLabel={COPY.nextPageAriaLabel}
            disabled={from + 1 === numPages}
            handleClick={() => setFrom(from + 1)}
            size={selectSize}
            colorPalette={colorPalette}
          />
          <ArrowButton
            icon={<FaAnglesRight />}
            ariaLabel={COPY.lastPageAriaLabel}
            disabled={from + 1 === numPages}
            handleClick={() => setFrom(numPages - 1)}
            size={selectSize}
            colorPalette={colorPalette}
          />
        </Flex>
      </Flex>
      {/* Display of what is currently showing. */}
      <HStack
        separator={<StackSeparator />}
        alignItems='center'
        justifyContent='flex-end'
        w='100%'
        bg='white'
        px={4}
        fontSize='sm'
        py={1}
      >
        <Span>
          {formatText(COPY.pageOf, {
            page: formatNumber(from + 1),
            total: formatNumber(numPages),
          })}
        </Span>
        <Span>
          {formatText(pluralForm(COPY.itemCount, total), {
            count: formatNumber(total),
          })}
        </Span>
      </HStack>
    </Stack>
  );
};
