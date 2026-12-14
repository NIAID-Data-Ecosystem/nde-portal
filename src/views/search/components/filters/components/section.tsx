import { Accordion, Box, Button, Flex, Text } from '@chakra-ui/react';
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
  /** Number of selected options. Clear Selection is disabled at 0. */
  selectedCount?: number;
  /** Clears every selection in this filter. */
  onClear?: () => void;
  colorPalette?: string;
}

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
    // Behind SHOW_FILTER_SELECTION_CONTROLS: the restyled header, the count,
    // and Clear Selection at the top of the filter's body.
    const hasSelection = SHOW_FILTER_SELECTION_CONTROLS && selectedCount > 0;

    return (
      <Accordion.Item
        value={id}
        bg='#fff'
        p={SHOW_FILTER_SELECTION_CONTROLS ? 1 : undefined}
        my={0.5}
        border='1px solid'
        borderRadius='md'
        borderColor='blackAlpha.200'
      >
        <Accordion.ItemContext>
          {({ expanded }) => {
            return (
              <>
                <h2>
                  <Flex
                    alignItems='center'
                    {...(SHOW_FILTER_SELECTION_CONTROLS
                      ? { gap: 2 }
                      : {
                          borderLeft: '4px solid',
                          borderBottom: '0.5px solid',
                          borderRadius: 'sm',
                          pr: { base: 4, md: 3 },
                          bg: expanded ? 'secondary.50' : 'transparent',
                          borderTopColor: expanded
                            ? 'secondary.100'
                            : 'gray.100',
                          borderBottomColor: expanded
                            ? 'transparent'
                            : 'gray.100',
                          borderLeftColor: expanded
                            ? 'secondary.300'
                            : 'transparent',
                          _hover: {
                            bg: expanded ? 'secondary.50' : 'gray.50',
                          },
                        })}
                  >
                    <Accordion.ItemTrigger
                      ref={triggerRef}
                      flex={1}
                      px={{ base: 4, md: 3 }}
                      gap={2}
                      borderRadius='sm'
                      {...(SHOW_FILTER_SELECTION_CONTROLS
                        ? {
                            bg: expanded ? 'secondary.50' : 'transparent',
                            _hover: {
                              bg: expanded ? 'transparent' : 'secondary.50',
                            },
                          }
                        : {
                            bg: 'transparent',
                            _hover: { bg: 'transparent' },
                            flexDirection: 'row',
                            py: {
                              base: expanded ? 3 : 2.5,
                              md: expanded ? 1.5 : 1,
                            },
                          })}
                    >
                      <Tooltip
                        content={
                          description.charAt(0).toUpperCase() +
                          description.slice(1)
                        }
                      >
                        <Text
                          as='span'
                          flex={1}
                          textAlign='left'
                          fontSize='sm'
                          color='gray.600'
                          mr={2}
                          fontWeight='medium'
                        >
                          {name}
                        </Text>
                      </Tooltip>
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
                      <Accordion.ItemIndicator />
                    </Accordion.ItemTrigger>
                    {filterId && (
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
                          />
                        </Box>
                      </Tooltip>
                    )}
                  </Flex>
                </h2>
                {expanded ? (
                  <Accordion.ItemContent
                    {...(SHOW_FILTER_SELECTION_CONTROLS
                      ? { pl: 0 }
                      : {
                          p: 0,
                          py: 0,
                          borderLeft: '4px solid',
                          borderLeftColor: 'secondary.200',
                          borderBottom: '0.25px solid',
                          borderBottomColor: 'gray.100',
                        })}
                  >
                    <Accordion.ItemBody py={0}>
                      {SHOW_FILTER_SELECTION_CONTROLS && onClear && (
                        <Flex justifyContent='flex-end' p={2}>
                          <Button
                            colorPalette={colorPalette}
                            variant='unstyled'
                            underline
                            size='2xs'
                            aria-label={formatText(
                              FILTERS_COPY.section.clear.ariaLabel,
                              { name },
                            )}
                            disabled={!hasSelection}
                            onClick={() => {
                              // Disabling the button drops its focus, so
                              // keep keyboard focus in the filter.
                              triggerRef.current?.focus();
                              onClear();
                            }}
                          >
                            {FILTERS_COPY.section.clear.label}
                          </Button>
                        </Flex>
                      )}
                      {children}
                    </Accordion.ItemBody>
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
  },
);
