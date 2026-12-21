import { Box, FlexProps, List, Text } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import Empty from 'src/components/empty';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import { RESERVED_CHARS } from 'src/utils/querystring-helpers';

export const EmptyState = ({ ...props }: FlexProps) => {
  return (
    <Empty message={SEARCH_COPY.noResults.title} alignSelf='center' {...props}>
      <Text>{SEARCH_COPY.noResults.body}</Text>
      <Box
        p={4}
        m={4}
        border='1px solid'
        borderRadius='semi'
        borderColor='gray.600'
        bg='niaid.50'
      >
        <Text fontWeight='medium'>
          {SEARCH_COPY.noResults.suggestionsHeading}
        </Text>
        <List.Root as='ul' listStyleType='disc' gap={1} lineHeight='moderate'>
          <List.Item listStyleType='inherit'>
            {SEARCH_COPY.noResults.suggestions.generalKeywords}
          </List.Item>
          <List.Item listStyleType='inherit'>
            {SEARCH_COPY.noResults.suggestions.fewerKeywords}
          </List.Item>
          <List.Item listStyleType='inherit'>
            {SEARCH_COPY.noResults.suggestions.reservedFields}
          </List.Item>
          <List.Item listStyleType='inherit'>
            {formatText(SEARCH_COPY.noResults.suggestions.reservedCharacters, {
              reservedChars: RESERVED_CHARS.join(' '),
            })}
          </List.Item>
          <List.Item>
            <Link href={SEARCH_COPY.noResults.cta.href} isExternal>
              {SEARCH_COPY.noResults.cta.label}
            </Link>
          </List.Item>
        </List.Root>
      </Box>
    </Empty>
  );
};
