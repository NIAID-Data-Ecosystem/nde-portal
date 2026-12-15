import { Accordion, Box, Button, Flex, Tag, Text } from '@chakra-ui/react';
import React, { useId, useRef } from 'react';
import { formatText, pluralForm } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import {
  SHOW_FILTER_SELECTION_CONTROLS,
  SHOW_FILTER_SELECTION_TAG_OPTION,
} from 'src/utils/feature-flags';

import FILTERS_COPY from '../filters-copy.json';
import { FilterSelectionStyle } from '../types';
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
  /**
   * 'tag': the count is a closable tag in the header that clears the filter,
   * in place of Clear Selection. Needs SHOW_FILTER_SELECTION_TAG_OPTION.
   */
  selectionStyle?: FilterSelectionStyle;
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
    selectionStyle = 'text',
    colorPalette = 'primary',
  }) => {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const tagLabelId = useId();
    // Behind SHOW_FILTER_SELECTION_CONTROLS: the restyled header, the count,
    // and Clear Selection at the top of the filter's body.
    const hasSelection = SHOW_FILTER_SELECTION_CONTROLS && selectedCount > 0;
    const isTagStyle =
      SHOW_FILTER_SELECTION_TAG_OPTION && selectionStyle === 'tag';
    const showTag = hasSelection && isTagStyle;
    const countLabel = formatText(
      pluralForm(FILTERS_COPY.section.selectedCount, selectedCount),
      { count: selectedCount.toLocaleString() },
    );
    const clearSelection = () => {
      // The control goes away or is disabled once the filter is cleared, so
      // keep keyboard focus in the filter.
      triggerRef.current?.focus();
      onClear?.();
    };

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
            const trigger = (
              <Accordion.ItemTrigger
                ref={triggerRef}
                flex={1}
                px={{ base: 4, md: 3 }}
                gap={2}
                borderRadius='sm'
                // The tag sits outside the trigger, so it's attached as the
                // description to be read with the name.
                aria-describedby={showTag ? tagLabelId : undefined}
                {...(SHOW_FILTER_SELECTION_CONTROLS
                  ? {
                      // The row around it is tinted instead, so the tag and
                      // chevron beside it look inside it.
                      bg: 'transparent',
                      _hover: { bg: 'transparent' },
                      ...(showTag && {
                        pe: 0,
                        // Rings the whole row, the tag and chevron too.
                        _focusVisible: {
                          outline: 'none',
                          _after: {
                            content: '""',
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 'sm',
                            outline: '2px solid',
                            outlineColor: 'colorPalette.focusRing',
                            pointerEvents: 'none',
                          },
                        },
                      }),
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
                    description.charAt(0).toUpperCase() + description.slice(1)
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
                {hasSelection && !isTagStyle && (
                  <Text color='secondary.700' fontSize='xs'>
                    {countLabel}
                  </Text>
                )}
                {!showTag && <Accordion.ItemIndicator />}
              </Accordion.ItemTrigger>
            );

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
                    {SHOW_FILTER_SELECTION_CONTROLS ? (
                      <Flex
                        flex={1}
                        minW={0}
                        alignItems='center'
                        gap={2}
                        borderRadius='sm'
                        bg={expanded ? 'secondary.50' : 'transparent'}
                        _hover={{
                          bg: expanded ? 'transparent' : 'secondary.50',
                        }}
                        {...(showTag && {
                          pe: { base: 4, md: 3 },
                          cursor: 'pointer',
                          position: 'relative',
                          // The tag's close button can't sit inside the
                          // trigger (a button in a button), so the tag and
                          // chevron sit beside it, and a click anywhere in the
                          // row toggles the filter as the trigger would. The
                          // trigger only toggles on a click while it has
                          // focus, as a real click on it gives it.
                          onClick: (e: React.MouseEvent) => {
                            if (triggerRef.current?.contains(e.target as Node))
                              return;
                            triggerRef.current?.focus();
                            triggerRef.current?.click();
                          },
                        })}
                      >
                        {trigger}
                        {showTag && (
                          <Tag.Root
                            colorPalette={colorPalette}
                            variant='surface'
                            rounded='full'
                            size='xs'
                            flexShrink={0}
                          >
                            <Tag.Label id={tagLabelId}>{countLabel}</Tag.Label>
                            {onClear && (
                              <Tag.EndElement>
                                <Tooltip
                                  content={FILTERS_COPY.section.clear.label}
                                >
                                  <Tag.CloseTrigger
                                    aria-label={formatText(
                                      FILTERS_COPY.section.clear.ariaLabel,
                                      { name },
                                    )}
                                    onClick={e => {
                                      // Clearing never toggles the filter.
                                      e.stopPropagation();
                                      clearSelection();
                                    }}
                                  />
                                </Tooltip>
                              </Tag.EndElement>
                            )}
                          </Tag.Root>
                        )}
                        {showTag && <Accordion.ItemIndicator />}
                      </Flex>
                    ) : (
                      trigger
                    )}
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
                            variant={
                              SHOW_FILTER_SELECTION_CONTROLS
                                ? 'surface'
                                : 'ghost'
                            }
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
                      {SHOW_FILTER_SELECTION_CONTROLS &&
                        !isTagStyle &&
                        onClear && (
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
                              onClick={clearSelection}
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
