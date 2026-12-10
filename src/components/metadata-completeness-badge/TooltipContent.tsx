import {
  Box,
  Flex,
  Grid,
  GridItem,
  Icon,
  Separator,
  Stack,
  Text,
} from '@chakra-ui/react';
import React from 'react';
import { FaCircleCheck, FaRegCircleUp } from 'react-icons/fa6';
import { FormattedResource } from 'src/utils/api/types';

import METADATA_COMPLETENESS_BADGE_COPY from './metadata-completeness-badge-copy.json';

const COPY = METADATA_COMPLETENESS_BADGE_COPY;

interface Stat {
  label: string;
  fields: { label: string; property: string; subLabel?: string }[];
  included: string[];
  augmented: string[];
  fill: string;
}
interface TooltipContentProps {
  type: FormattedResource['@type'];
  data: Stat[];
}

const Score = ({ fill, label, included, fields }: Stat) => {
  return (
    <Flex
      mt={1.5}
      bg={fill}
      px={2}
      py={1}
      color='white'
      justifyContent='space-between'
    >
      <Flex alignItems='center' flex={1} mr={1}>
        {label && <Text color='inherit'>{label}</Text>}
      </Flex>

      <Text color='inherit' fontWeight='medium'>
        {included.length}
        <Text as='span' ml={1} color='inherit'>
          / {fields.length}
        </Text>
      </Text>
    </Flex>
  );
};
export const TooltipContent = ({ data }: TooltipContentProps) => {
  const max_total_score = data.reduce((acc, curr) => {
    acc += curr.fields.length;
    return acc;
  }, 0);

  const current_total_score = data.reduce((acc, curr) => {
    acc += curr.included.length;
    return acc;
  }, 0);

  return (
    <Flex flexDirection='column' p={1} minW={200} maxWidth='90vw'>
      <Text fontWeight='semibold' fontSize='sm'>
        {COPY.heading}
      </Text>
      {/* Total score */}
      <Flex my={1}>
        <Text fontWeight='semibold' flex={1}>
          {COPY.totalScore}
        </Text>
        <Text mx={1} color='gray.600' fontWeight='bold'>
          {current_total_score} / {max_total_score}
        </Text>
      </Flex>
      <Separator />
      {/* Rows of included and augmented fields */}
      <Stack direction='row' flexWrap='wrap'>
        {data.map(item => (
          <Box key={item.label} my={1} minWidth='200px' flex={1}>
            <Score {...item} />
            <Stack gap={0}>
              {item.fields
                .sort((a, b) => a.label.localeCompare(b.label))
                .map((field, idx) => {
                  return (
                    <Grid
                      key={field.property}
                      templateColumns='repeat(4, 1fr)'
                      gap={1}
                      border='1px solid'
                      borderColor='gray.100'
                      bg={idx % 2 ? 'bg.alt' : 'white'}
                    >
                      <GridItem
                        px={1}
                        py={0.5}
                        colSpan={3}
                        fontWeight='medium'
                        color='gray.600'
                      >
                        <Text>
                          {field.label}{' '}
                          {field.subLabel ? <>({field.subLabel})</> : ''}
                        </Text>
                      </GridItem>
                      <GridItem
                        display='flex'
                        colSpan={1}
                        alignItems='center'
                        justifyContent='center'
                        borderLeft='1px solid'
                        borderLeftColor='gray.100'
                      >
                        {item.included.includes(field.property) && (
                          <Icon
                            as={FaCircleCheck}
                            color='green.500'
                            boxSize={4}
                          />
                        )}
                        {item.augmented.includes(field.property) && (
                          <Icon
                            as={FaRegCircleUp}
                            color='green.500'
                            boxSize={4}
                          />
                        )}
                      </GridItem>
                    </Grid>
                  );
                })}
            </Stack>
          </Box>
        ))}
      </Stack>
      <Text fontStyle='italic' textAlign='end' mt={1}>
        <Icon as={FaRegCircleUp} color='green.500' boxSize={4} mr={1} />
        {COPY.augmentedNote}
      </Text>
    </Flex>
  );
};
