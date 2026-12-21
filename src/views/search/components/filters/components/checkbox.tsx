import {
  Checkbox as ChakraCheckbox,
  Skeleton,
  SkeletonProps,
  Stack,
  Tag,
  Text,
  TextProps,
} from '@chakra-ui/react';
import { sendGTMEvent } from '@next/third-parties/google';
import React, { useCallback, useRef } from 'react';
import { formatText } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import { SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS } from 'src/utils/feature-flags';

import FILTERS_COPY from '../filters-copy.json';
import { FilterItem } from '../types';

// [chakra-to-do]: consider: Virtualized listbox component https://chakra-ui.com/docs/components/listbox#virtualized

// Memoized Checkbox component to prevent unnecessary re-renders
interface FilterCheckboxProps extends FilterItem {
  loading: boolean;
  isUpdating?: boolean;
  colorPalette?: string;
  filterName: string;
}

// Display the tooltip label for the filter term
const getTooltipLabel = (
  term: FilterItem['term'],
  filterName: FilterCheckboxProps['filterName'],
) => {
  if (term === '-_exists_') {
    const name =
      filterName.charAt(0).toUpperCase() + filterName.slice(1).toLowerCase();
    return formatText(FILTERS_COPY.existsOptions.noneTooltip, { name });
  } else if (term === '_exists_') {
    return formatText(FILTERS_COPY.existsOptions.anyTooltip, {
      name: filterName.toLocaleLowerCase(),
    });
  }
  return '';
};

// v2's Skeleton faded its content in only when it went from loading to loaded,
// but v3's also fades in whenever it mounts already loaded. The virtualized
// list mounts checkboxes all the time - scrolling, clearing the filter search,
// a group header row giving way to a term - and each of those would blink, so
// the fade is held back until this skeleton has actually been seen loading.
const LabelSkeleton = ({ loading, ...props }: SkeletonProps) => {
  const hasBeenLoading = useRef(loading);
  if (loading) hasBeenLoading.current = true;

  return (
    <Skeleton
      loading={loading}
      css={hasBeenLoading.current ? undefined : { '--fade-duration': '0s' }}
      {...props}
    />
  );
};

// The heading of a group of options in a filter list.
export const FilterGroupHeading = (props: TextProps) => (
  <Text
    px={3}
    fontSize='sm'
    fontWeight='semibold'
    lineHeight='shorter'
    pt={2}
    pb={1}
    {...props}
  />
);

// Capitalize the first letter of a string, but only if it is not empty
const capitalize = (str: string) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

// The label and sublabel a term's checkbox shows. The filter list's search
// matches the Any/No options by this label.
export const transformCheckboxLabel = ({
  facet,
  filterName,
  label,
  term,
}: Pick<FilterCheckboxProps, 'facet' | 'filterName' | 'label' | 'term'>) => {
  if (facet === 'includedInDataCatalog.name') {
    return { label };
  }
  // Split the label into scientific name and common name if it contains '|'
  if (term?.includes('|')) {
    const [scientificName, commonName] = label.split(' | ');
    return {
      label: capitalize(commonName || label),
      subLabel: capitalize(scientificName),
    };
  } else if (term.includes('_exists_')) {
    if (SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS) {
      return {
        label:
          term === '-_exists_'
            ? FILTERS_COPY.existsOptions.unspecified
            : FILTERS_COPY.existsOptions.specified,
        subLabel: '',
      };
    }
    // Chosen by term: the term's own label ("Any"/"No") is data, never shown.
    return {
      label: capitalize(
        formatText(
          term === '-_exists_'
            ? FILTERS_COPY.existsOptions.none
            : FILTERS_COPY.existsOptions.any,
          { name: filterName.toLowerCase() },
        ),
      ),
      subLabel: '',
    };
  }

  return { label: capitalize(label), subLabel: '' };
};

export const Checkbox: React.FC<FilterCheckboxProps> = React.memo(
  ({
    colorPalette,
    count,
    filterName,
    isHeader,
    loading,
    term,
    isUpdating,
    ...props
  }) => {
    let { label, subLabel } = transformCheckboxLabel({
      label: props.label,
      term,
      filterName,
      facet: props.facet,
    });

    // Note: Requested by Andrew to track the usage of this filter option.
    const trackGAEvent = useCallback((value: string, filterName: string) => {
      if (value.includes('_exists_') || value.includes('-_exists_')) {
        sendGTMEvent({
          label: filterName || 'unknown_filter',
          event: 'filter_checkbox_click',
          value:
            value === '_exists_'
              ? `Any Specified: ${filterName}`
              : `Not Specified: ${filterName}`,
          eventValue:
            value === '_exists_'
              ? `Any Specified: ${filterName}`
              : `Not Specified: ${filterName}`,
        });
      }
    }, []);
    const tooltipText = getTooltipLabel(term, filterName);

    // Display the header label for the group
    if (isHeader) {
      return <FilterGroupHeading>{label}</FilterGroupHeading>;
    }

    return (
      <ChakraCheckbox.Root
        onCheckedChange={() => {
          trackGAEvent(term, filterName);
        }}
        value={term}
        w='100%'
        px={3}
        pr={2}
        py={1.5}
        // Line the checkbox up with the first line of the label. Where that line
        // sits depends on the layout: a one-line label is centred against the
        // count tag, while a label that wraps or has a sublabel starts at the
        // top. A fixed margin can't cover both, so align on the baseline instead.
        alignItems='baseline'
        colorPalette={colorPalette}
        _hover={{
          bg: `${colorPalette}.50`,
        }}
        css={{
          // The control has no text, so the baseline it would otherwise report
          // is its bottom edge (or the check icon's once checked). This
          // zero-width character gives it a real text baseline, centred in the
          // box. It must use the label's font size and line height so the
          // control lands centred on the label's first line.
          '& .chakra-checkbox__control::before': {
            content: '"\\200B"',
            fontSize: 'sm',
            lineHeight: 'shorter',
          },
        }}
      >
        <ChakraCheckbox.HiddenInput />
        <ChakraCheckbox.Control />
        <ChakraCheckbox.Label flex={1}>
          {/* The label is hidden only on first load. While the counts update
              it stays readable, so the option can still be read and
              selected, and only the count is hidden (below). */}
          <LabelSkeleton
            loading={!!loading}
            display='flex'
            alignItems='center'
            flex={1}
          >
            <Tooltip content={tooltipText} disabled={!tooltipText}>
              <Stack
                gap={0.5}
                flex={1}
                wordBreak='break-word'
                color='text.heading'
                fontSize='sm'
                lineHeight='shorter'
                mr={0.5}
                display='flex'
                justifyContent='center'
                flexDirection='column'
                fontWeight={subLabel ? 'semibold' : 'normal'}
              >
                {label}

                {subLabel && (
                  <Text as='span' color='fg.muted' mr={0.5}>
                    {subLabel}
                  </Text>
                )}
              </Stack>
            </Tooltip>

            {/* Display the count of the filter term. Hidden while the counts
                update, since the shown count may no longer be current. */}
            {typeof count === 'number' && (
              <LabelSkeleton
                loading={!!isUpdating}
                rounded='full'
                flexShrink={0}
              >
                <Tag.Root
                  as='span'
                  className='tag-count'
                  variant='subtle'
                  size='sm'
                  colorPalette={colorPalette}
                  rounded='full'
                >
                  <Tag.Label>{count?.toLocaleString('en-US')}</Tag.Label>
                </Tag.Root>
              </LabelSkeleton>
            )}
          </LabelSkeleton>
        </ChakraCheckbox.Label>
      </ChakraCheckbox.Root>
    );
  },
);
