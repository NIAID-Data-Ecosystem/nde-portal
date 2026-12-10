import { Box, Heading, Text, VStack } from '@chakra-ui/react';
import REPOSITORY_MATCHER_COPY from 'configs/content/repository-matcher.json';
import React from 'react';

import { RepositoryMatcherColumn } from '../types';

const COPY = REPOSITORY_MATCHER_COPY.dictionary;

interface DataDictionaryProps {
  columns: RepositoryMatcherColumn[];
  presentTermsByColumnId?: Record<string, Set<string>>;
}

export const DataDictionary: React.FC<DataDictionaryProps> = ({
  columns,
  presentTermsByColumnId,
}) => {
  return (
    <Box
      my={6}
      fontSize='sm'
      bg='#fff'
      borderRadius='semi'
      border='1px solid'
      borderColor='gray.100'
      overflow='hidden'
    >
      <VStack p={4} alignItems='flex-start'>
        <Heading as='h2' fontSize='lg'>
          {COPY.heading}
        </Heading>
        <Text lineHeight='moderate'>{COPY.subtitle}</Text>
      </VStack>
      {[...columns]
        .sort((a, b) => a.header.localeCompare(b.header))
        .map(({ id, header, description, info }) => {
          const terms = info?.terms;
          if (!description && !terms) return null;
          // Restrict the listed terms to those present in the data when we
          // have a value set for this column; otherwise list all terms.
          const presentTerms = presentTermsByColumnId?.[id];
          const visibleTerms = presentTerms
            ? terms?.filter(term => presentTerms.has(term.label || ''))
            : terms;
          return (
            <Box key={id} lineHeight='tall' width='100%'>
              <Box
                bg='niaid.50'
                borderTop='1px solid'
                borderBottom='1px solid'
                borderColor='niaid.100'
                p={2}
                px={4}
                width='100%'
              >
                {header && (
                  <Text
                    fontWeight='semibold'
                    color='text.heading'
                    fontSize='md'
                  >
                    {header}
                  </Text>
                )}
                {description && <Text color='gray.600'>{description}</Text>}
              </Box>
              {visibleTerms && visibleTerms.length > 0 && (
                <VStack mx={6} my={4} alignItems='flex-start'>
                  {visibleTerms.map(term => (
                    <Box key={term.label}>
                      <Text fontWeight='semibold'>{term.label}</Text>
                      <Text as='span' fontWeight='normal'>
                        {term.description}
                      </Text>
                    </Box>
                  ))}
                </VStack>
              )}
            </Box>
          );
        })}
    </Box>
  );
};
