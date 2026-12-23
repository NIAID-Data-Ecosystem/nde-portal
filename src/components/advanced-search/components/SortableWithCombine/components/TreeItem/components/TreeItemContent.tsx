import { Box, Flex, Tag, Text } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import React, { useCallback, useMemo } from 'react';
import { SearchTypesConfigProps } from 'src/components/advanced-search/components/Search/search-types-config';
import { getUnionTheme } from 'src/components/advanced-search/utils/query-helpers';
import { RichText } from 'src/components/rich-text';

import { Value } from '../../../types';
import {
  getFieldName,
  getSearchOptionsForField,
  getSearchType,
} from '../helpers';

interface TreeItemContentProps extends Value {
  childCount?: number;
  searchOptionsList: SearchTypesConfigProps[];
}

/**
 * [TreeItemContent]
 * Displays the content of a TreeItem such as term, search option type and field.
 */
export const TreeItemContent = React.memo((props: TreeItemContentProps) => {
  const { field, querystring, union, term, childCount, searchOptionsList } =
    props;

  // Search Options change depending on what field is selected.
  const searchOptions = useMemo(
    () =>
      getSearchOptionsForField(
        { field, querystring, union, term },
        searchOptionsList,
      ),
    [field, querystring, union, term, searchOptionsList],
  );

  // Get search type from querystring format.
  const searchType = useMemo(
    () => getSearchType({ field, querystring, union, term }, searchOptions),
    [field, querystring, union, term, searchOptions],
  );

  // The field's name, or the field as typed when the schema doesn't have it.
  const fieldName = useMemo(
    () => field && getFieldName(field, term),
    [field, term],
  );

  const getDisplayTerm = useCallback(() => {
    if (field === '_exists_' || field === '-_exists_') {
      return (
        <Text as='span'>
          <RichText
            text={
              field === '_exists_'
                ? ADVANCED_SEARCH_COPY.queryBuilder.item.exists
                : ADVANCED_SEARCH_COPY.queryBuilder.item.notExists
            }
            values={{
              name: (
                <Text as='span' fontWeight='bold'>
                  {fieldName}
                </Text>
              ),
            }}
          />
        </Text>
      );
    }
    return <Text as='span'>{term}</Text>;
  }, [field, term, fieldName]);

  return (
    <Flex flex={1} alignItems='center'>
      <Box flex={1}>
        {/* Label displaying search type (such as contains, exact, etc.) */}
        {!childCount && searchType && (
          <Text
            fontWeight='semibold'
            fontFamily='heading'
            fontSize='10px'
            textTransform='uppercase'
          >
            {searchType.label}
          </Text>
        )}

        {/* Formatted term for display */}
        <Text fontSize='sm' fontWeight='medium' lineClamp={2}>
          {childCount ? term : getDisplayTerm()}
        </Text>
      </Box>
      {field && (
        <Tag.Root
          colorPalette={union ? getUnionTheme(union).colorPalette : 'gray'}
          variant='subtle'
          size='sm'
          mr={2}
        >
          <Tag.Label>{fieldName}</Tag.Label>
        </Tag.Root>
      )}
    </Flex>
  );
});
