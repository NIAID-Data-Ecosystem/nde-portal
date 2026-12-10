import { Box, Heading, HStack, Skeleton, Text } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import { BookmarkButton } from 'src/components/bookmark-buttons/button';
import { DisplayHTMLString } from 'src/components/html-content';
import { pluralForm } from 'src/components/rich-text';
import { useBookmarkDataset } from 'src/hooks/useBookmarkDataset';
import { FormattedResource } from 'src/utils/api/types';
import { ENABLE_AUTH } from 'src/utils/feature-flags';

interface HeaderProps {
  loading: boolean;
  name?: FormattedResource['name'];
  alternateName?: FormattedResource['alternateName'];
  id?: FormattedResource['id'];
}

const Header = ({ loading, name, alternateName, id }: HeaderProps) => {
  const nameToDisplay = name || RESOURCES_COPY.header.nameFallback;
  const { isFavorited, toggleBookmark, isDisabled } = useBookmarkDataset({
    id,
    name: nameToDisplay,
  });

  const showBookmarkButton = ENABLE_AUTH;

  return (
    <>
      <Skeleton
        loading={loading}
        w='100%'
        overflow='unset'
        position={['unset', 'unset', 'sticky']}
        top='0px'
        zIndex='docked'
        bg='white'
        px={6}
        pt={4}
      >
        <HStack alignItems='flex-start' justifyContent='space-between' w='100%'>
          {/* The h1 holds only the name. The alternate names sit below it,
          outside the heading, with the font and line height they used to
          inherit from it. */}
          <Box>
            <Heading
              as='h1'
              fontSize='xl'
              fontWeight='bold'
              lineHeight='moderate'
              wordBreak='break-word'
            >
              <DisplayHTMLString>{nameToDisplay}</DisplayHTMLString>
            </Heading>
            {alternateName && (
              <Text
                color='text.body'
                fontFamily='heading'
                fontSize='sm'
                fontWeight='normal'
                lineHeight='moderate'
                wordBreak='break-word'
              >
                {pluralForm(
                  RESOURCES_COPY.header.alternateNames,
                  Array.isArray(alternateName) ? alternateName.length : 1,
                )}{' '}
                {Array.isArray(alternateName)
                  ? alternateName.join(', ')
                  : alternateName}
              </Text>
            )}
          </Box>
          {showBookmarkButton && (
            <BookmarkButton
              isFavorited={isFavorited}
              onClick={toggleBookmark}
              disabled={isDisabled}
            />
          )}
        </HStack>
      </Skeleton>
    </>
  );
};

export default Header;
