import { Box, Button, Flex, List, Tag, Text } from '@chakra-ui/react';
import React, { useId } from 'react';
import { formatText } from 'src/components/rich-text';

import FILTERS_COPY from '../../filters-copy.json';
import type { TagInfo } from '.';
import { TagGroup } from './utils';

/** Marks each tag's remove button, so focus can move between them. */
export const REMOVE_BUTTON_ATTRIBUTE = 'data-filter-tag-remove';

interface FilterTagGroupProps {
  group: TagGroup;
  onRemove: (tag: TagInfo, index: number) => void;
  onClear: () => void;
}

/**
 * One filter's active selections: its name once, a Clear button that clears
 * the filter, and a removable tag per selection showing just the value.
 */
export const FilterTagGroup = ({
  group,
  onRemove,
  onClear,
}: FilterTagGroupProps) => {
  const nameId = useId();
  const { name, tags } = group;

  return (
    <Box
      role='group'
      aria-labelledby={nameId}
      border='1px solid'
      borderColor='gray.200'
      borderRadius='md'
      px={2.5}
      py={2}
      minW={0}
      maxW='100%'
    >
      <Flex alignItems='baseline' justifyContent='space-between' gap={4} mb={2}>
        <Text
          id={nameId}
          fontSize='sm'
          fontWeight='semibold'
          lineHeight='short'
          color='gray.800'
        >
          {name}
        </Text>
        <Button
          variant='unstyled'
          underline
          size='2xs'
          colorPalette='gray'
          color='gray.600'
          fontSize='xs'
          fontWeight='normal'
          flexShrink={0}
          aria-label={formatText(FILTERS_COPY.section.clear.ariaLabel, {
            name,
          })}
          onClick={onClear}
        >
          {FILTERS_COPY.tags.groupClear.label}
        </Button>
      </Flex>
      <List.Root flexDirection='row' flexWrap='wrap' gap={1.5} paddingStart={0}>
        {tags.map((tag, index) => (
          <List.Item key={tag.key} maxW='100%'>
            <Tag.Root
              colorPalette='secondary'
              variant='surface'
              size='sm'
              rounded='full'
            >
              {/* Long values wrap instead of being cut off. */}
              <Tag.Label
                lineClamp='none'
                whiteSpace='normal'
                overflowWrap='anywhere'
              >
                {tag.displayValue}
              </Tag.Label>
              <Tag.EndElement>
                <Tag.CloseTrigger
                  {...{ [REMOVE_BUTTON_ATTRIBUTE]: '' }}
                  aria-label={formatText(FILTERS_COPY.tags.removeAriaLabel, {
                    label: formatText(FILTERS_COPY.tags.valueLabel, {
                      name,
                      value: tag.displayValue,
                    }),
                  })}
                  onClick={() => onRemove(tag, index)}
                />
              </Tag.EndElement>
            </Tag.Root>
          </List.Item>
        ))}
      </List.Root>
    </Box>
  );
};
