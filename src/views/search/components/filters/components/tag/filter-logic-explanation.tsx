import {
  Box,
  Button,
  Collapsible,
  CollapsibleRootProps,
  Flex,
  List,
  Text,
} from '@chakra-ui/react';
import React from 'react';
import { FaAngleDown } from 'react-icons/fa6';
import { RichText } from 'src/components/rich-text';

import FILTERS_COPY from '../../filters-copy.json';
import { FilterCriterion } from './criteria';

// The AND between two criteria: a rule each side of the word.
const AndSeparator = () => (
  <Flex alignItems='center' gap={3} my={2}>
    <Box width='1rem' borderTop='1px solid' borderColor='gray.200' />
    <Text
      fontSize='xs'
      fontWeight='semibold'
      letterSpacing='wider'
      color='gray.600'
    >
      {FILTERS_COPY.filterLogic.and}
    </Text>
    <Box flex={1} borderTop='1px solid' borderColor='gray.200' />
  </Flex>
);

interface FilterLogicExplanationProps extends CollapsibleRootProps {
  criteria: FilterCriterion[];
  // Shown before the trigger, on the same row (the active filters heading).
  header?: React.ReactNode;
}

/**
 * "How are my filters combined?": a collapsed section that spells out the
 * current selections as the criteria a result must meet, with AND between
 * them and "or" inside each. Its trigger ends the row `header` starts, and
 * the criteria open below that row.
 */
export const FilterLogicExplanation = ({
  criteria,
  header,
  ...props
}: FilterLogicExplanationProps) => (
  <Collapsible.Root {...props}>
    <Flex>
      {header}
      <Collapsible.Trigger asChild>
        <Button
          variant='unstyled'
          size='xs'
          colorPalette='gray'
          color='gray.600'
          fontWeight='normal'
          gap={1.5}
          textAlign='start'
          whiteSpace='normal'
          _hover={{ color: 'gray.800' }}
        >
          {FILTERS_COPY.filterLogic.label}
          <Collapsible.Indicator
            as={FaAngleDown}
            boxSize={3.5}
            transition='transform 200ms ease'
            _open={{ transform: 'rotate(180deg)' }}
            aria-hidden
          />
        </Button>
      </Collapsible.Trigger>
    </Flex>
    <Collapsible.Content>
      <Box
        my={2}
        p={3}
        border='1px solid'
        borderColor='gray.200'
        borderRadius='md'
        fontSize='sm'
        lineHeight='short'
      >
        <Text mb={3}>
          <RichText text={FILTERS_COPY.filterLogic.description} />
        </Text>
        <List.Root paddingStart={1}>
          {criteria.map((criterion, index) => (
            <List.Item key={criterion.key}>
              {index > 0 && <AndSeparator />}
              <Text fontWeight='semibold' color='gray.800' mb={1}>
                {criterion.name}
              </Text>
              {criterion.description && <Text>{criterion.description}</Text>}
              {criterion.alternatives && (
                <>
                  <Text>{FILTERS_COPY.filterLogic.anyOf}</Text>
                  <List.Root listStyleType='disc' paddingStart={5} mt={1}>
                    {criterion.alternatives.map(alternative => (
                      <List.Item key={alternative}>{alternative}</List.Item>
                    ))}
                  </List.Root>
                </>
              )}
            </List.Item>
          ))}
        </List.Root>
      </Box>
    </Collapsible.Content>
  </Collapsible.Root>
);
