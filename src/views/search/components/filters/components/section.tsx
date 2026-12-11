import { Accordion, Box, Button, Flex, Tag, Text } from '@chakra-ui/react';
import React, { useRef } from 'react';
import { formatText, pluralForm } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import { SHOW_FILTER_SELECTION_CONTROLS } from 'src/utils/feature-flags';

import FILTERS_COPY from '../filters-copy.json';
import { FiltersChartToggle } from './filters-chart-toggle';

interface FiltersSectionProps {
  id: string;
  name: string;
  description: string;
  children: React.ReactNode;
  // Optional visualization properties
  filterId?: string;
  isVizActive?: boolean;
  onToggleViz?: (filterId: string) => void;
  /** Number of selected options. The count and Clear show only above 0. */
  selectedCount?: number;
  /** Clears every selection in this filter. */
  onClear?: () => void;
  colorPalette?: string;
}

// The closed header's height (px): below md its padding gives it 45, and from
// md the chart toggle inside it used to give it 40, which `minH` keeps. The
// outside chart toggle is as tall as the closed filter: the header plus the
// filter's 1px top and bottom borders.
const HEADER_HEIGHT = { base: 40, md: 36 };
const HEADER_MIN_HEIGHT = {
  base: `${HEADER_HEIGHT.base}px`,
  md: `${HEADER_HEIGHT.md}px`,
};
const OUTSIDE_CHART_TOGGLE_SIZE = {
  base: `${HEADER_HEIGHT.base}px`,
  md: `${HEADER_HEIGHT.md}px`,
};

/*
[COMPONENT INFO]:
Filter drawer corresponding to a filter facet.
*/
export const FiltersSection: React.FC<FiltersSectionProps> = React.memo(
  ({
    id,
    name,
    description,
    children,
    filterId,
    isVizActive,
    onToggleViz,
    selectedCount = 0,
    onClear,
    colorPalette = 'primary',
  }) => {
    const triggerRef = useRef<HTMLButtonElement>(null);
    // Behind SHOW_FILTER_SELECTION_CONTROLS: the count, Clear, and the
    // chevron at the far right of the header.
    const hasSelection = SHOW_FILTER_SELECTION_CONTROLS && selectedCount > 0;
    // Also behind it: the chart toggle sits beside the filter, outside it, as
    // its own bordered button on the header's line.
    const isChartOutside = SHOW_FILTER_SELECTION_CONTROLS && !!filterId;

    const chartToggle = filterId && (
      <Tooltip
        content={formatText(
          isVizActive
            ? FILTERS_COPY.chartToggle.removeLabel
            : FILTERS_COPY.chartToggle.addLabel,
          { name },
        )}
      >
        <Box flexShrink={0}>
          <FiltersChartToggle
            isActive={!!isVizActive}
            name={name}
            onClick={() => {
              onToggleViz && onToggleViz(filterId);
            }}
            {...(isChartOutside && {
              // Styled like the filter's box, and as tall as it is closed.
              variant: 'surface',
              // bg: '#fff',
              // borderColor: 'blackAlpha.200',
              // borderRadius: 'md',
              h: OUTSIDE_CHART_TOGGLE_SIZE,
              minW: OUTSIDE_CHART_TOGGLE_SIZE,
            })}
          />
        </Box>
      </Tooltip>
    );

    const item = (
      <Accordion.Item
        bg='#fff'
        my={isChartOutside ? 0 : 0.5}
        flex={isChartOutside ? 1 : undefined}
        minW={0}
        border='1px solid'
        borderRadius='md'
        borderColor='blackAlpha.200'
        value={id}
      >
        <Accordion.ItemContext>
          {({ expanded }) => {
            return (
              <>
                <h2>
                  <Flex
                    alignItems='center'
                    borderLeft='4px solid'
                    borderBottom='0.5px solid'
                    borderRadius='sm'
                    pr={{ base: 4, md: 3 }}
                    // Keeps the height the chart toggle used to give it, so
                    // headers with and without Clear line up.
                    minH={isChartOutside ? HEADER_MIN_HEIGHT : undefined}
                    bg={expanded ? 'secondary.50' : 'transparent'}
                    borderTopColor={expanded ? 'secondary.100' : 'gray.100'}
                    borderBottomColor={expanded ? 'transparent' : 'gray.100'}
                    borderLeftColor={expanded ? 'secondary.300' : 'transparent'}
                    _hover={{
                      bg: expanded ? 'secondary.50' : 'gray.50',
                    }}
                  >
                    <Accordion.ItemTrigger
                      ref={triggerRef}
                      flex={1}
                      bg='transparent'
                      _hover={{ bg: 'transparent' }}
                      px={{ base: 4, md: 3 }}
                      gap={2}
                      borderRadius='sm'
                      flexDirection='row'
                      // When the name and the count don't fit on one line,
                      // the count wraps under the name.
                      flexWrap={
                        SHOW_FILTER_SELECTION_CONTROLS ? 'wrap' : undefined
                      }
                      rowGap={1}
                      py={{
                        base: expanded ? 3 : 2.5,
                        md: expanded ? 1.5 : 1,
                      }}
                    >
                      <Tooltip
                        content={
                          description.charAt(0).toUpperCase() +
                          description.slice(1)
                        }
                      >
                        <Text
                          as='span'
                          // Sized to the name first, so the count wraps under
                          // it before the name itself wraps.
                          flex={SHOW_FILTER_SELECTION_CONTROLS ? '1 1 auto' : 1}
                          textAlign='left'
                          fontSize='sm'
                          color='gray.600'
                          mr={2}
                          fontWeight='medium'
                        >
                          {name}
                        </Text>
                      </Tooltip>
                      {/* Inside the trigger, so it's read with the name. */}
                      {hasSelection && (
                        <Text color='secondary.700' fontSize='xs'>
                          {formatText(
                            pluralForm(
                              FILTERS_COPY.section.selectedCount,
                              selectedCount,
                            ),
                            { count: selectedCount.toLocaleString() },
                          )}
                        </Text>
                      )}
                      {!SHOW_FILTER_SELECTION_CONTROLS && (
                        <Accordion.ItemIndicator />
                      )}
                    </Accordion.ItemTrigger>
                    {/* Outside the trigger, so clearing never toggles the
                        filter open or closed. */}
                    {hasSelection && onClear && (
                      <Button
                        colorPalette={colorPalette}
                        variant='unstyled'
                        underline
                        size='2xs'
                        flexShrink={0}
                        mr={2}
                        aria-label={formatText(
                          FILTERS_COPY.section.clear.ariaLabel,
                          { name },
                        )}
                        onClick={() => {
                          // The button goes away once the filter is cleared,
                          // so keep keyboard focus in the filter.
                          triggerRef.current?.focus();
                          onClear();
                        }}
                      >
                        {FILTERS_COPY.section.clear.label}
                      </Button>
                    )}
                    {!isChartOutside && chartToggle}
                    {SHOW_FILTER_SELECTION_CONTROLS && (
                      // Outside the trigger, after the other controls. The
                      // chevron is hidden from assistive tech, so clicking it
                      // forwards to the trigger, which keyboard and screen
                      // reader users use instead. The trigger only toggles
                      // on a click while it has focus, as a real click on it
                      // gives it.
                      <Box
                        as='span'
                        display='flex'
                        flexShrink={0}
                        cursor='pointer'
                        aria-hidden
                        onClick={() => {
                          triggerRef.current?.focus();
                          triggerRef.current?.click();
                        }}
                      >
                        <Accordion.ItemIndicator />
                      </Box>
                    )}
                  </Flex>
                </h2>
                {expanded ? (
                  <Accordion.ItemContent
                    p={0}
                    py={0}
                    borderLeft='4px solid'
                    borderLeftColor='secondary.200'
                    borderBottom='0.25px solid'
                    borderBottomColor='gray.100'
                  >
                    <Accordion.ItemBody py={0}>{children}</Accordion.ItemBody>
                  </Accordion.ItemContent>
                ) : (
                  <></>
                )}
              </>
            );
          }}
        </Accordion.ItemContext>
      </Accordion.Item>
    );

    if (!isChartOutside) return item;

    return (
      <Flex alignItems='flex-start' gap={1} my={0.5}>
        {item}
        {chartToggle}
      </Flex>
    );
  },
);
