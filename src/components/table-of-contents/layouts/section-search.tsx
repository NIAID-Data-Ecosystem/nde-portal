import { Box, Flex, Text } from '@chakra-ui/react';
import { pluralForm, RichText } from 'src/components/rich-text';
import { SearchInput, SearchInputProps } from 'src/components/search-input';

import TABLE_OF_CONTENTS_COPY from '../table-of-contents-copy.json';

interface SectionSearchProps extends SearchInputProps {
  data: any[];
}

export const SectionSearch: React.FC<SectionSearchProps> = ({
  ariaLabel,
  placeholder,
  data,
  size = 'sm',
  value,
  handleChange,
}) => {
  return (
    <Flex justifyContent='flex-end' flex={1}>
      <Box w='300px' my={0.5}>
        <SearchInput
          size={size}
          ariaLabel={ariaLabel}
          placeholder={placeholder}
          value={value}
          handleChange={handleChange}
          type='text'
          colorPalette='secondary'
        />
        <Text
          fontSize='sm'
          fontWeight='light'
          mt={1}
          color='gray.600'
          textAlign='right'
        >
          <RichText
            text={pluralForm(
              TABLE_OF_CONTENTS_COPY.search.resultCount,
              data.length,
            )}
            values={{ count: data.length }}
            components={{ count: <Text as='span' fontWeight='medium' /> }}
          />
        </Text>
      </Box>
    </Flex>
  );
};
