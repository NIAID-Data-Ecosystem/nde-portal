import {
  Flex,
  FlexProps,
  HStack,
  Stack,
  Text,
  TextProps,
  VStack,
} from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import { BookmarkIconButton } from 'src/components/bookmark-buttons/icon-button';
import { Link } from 'src/components/link';
import { AI_ASSISTED_SEARCH_KC_LINK } from 'src/components/page-container/components/search/components/ai-toggle';
import { RichText } from 'src/components/rich-text';
import { useAuth } from 'src/hooks/useAuth';
import { useUserData } from 'src/hooks/useUserData';
import { findSavedQueryIndex } from 'src/hooks/useUserData/helpers';
import { ENABLE_AUTH } from 'src/utils/feature-flags';

import { SelectedFilterType } from '../filters';

export const SearchResultsHeading = ({ children, ...props }: TextProps) => {
  return (
    <Text fontSize='sm' fontWeight='medium' {...props}>
      {children}
    </Text>
  );
};

const AIBanner: React.FC<FlexProps & { colorPalette?: string }> = ({
  colorPalette = 'primary',
  children,
  ...rest
}) => {
  return (
    <Flex
      bg={`${colorPalette}.100`}
      borderRadius='semi'
      color={`${colorPalette}.600`}
      flex={1}
      fontWeight='medium'
      lineHeight='shorter'
      width='100%'
      px={2}
      py={2}
      {...rest}
    >
      {children}
    </Flex>
  );
};
export const SearchResultsHeader = ({
  querystring,
  showAIBanner,
  selectedFilters,
}: {
  querystring: string;
  showAIBanner: boolean | null;
  selectedFilters: SelectedFilterType;
}) => {
  const { user, login } = useAuth();

  const { savedQueries, addSavedQuery, removeSavedQuery } = useUserData();

  const isFavorited =
    findSavedQueryIndex(savedQueries, {
      query: querystring,
      filters: selectedFilters,
    }) !== -1;
  return (
    <VStack alignItems='flex-start' gap={1} fontSize='sm' flex={1}>
      {showAIBanner && (
        <AIBanner>
          <Text lineHeight='moderate'>
            <RichText
              text={SEARCH_COPY.resultsHeader.aiBanner}
              values={{ docsHref: AI_ASSISTED_SEARCH_KC_LINK }}
              renderLink={(href, children) => (
                <Link
                  href={href}
                  color='inherit'
                  _hover={{ color: 'inherit' }}
                  _visited={{ color: 'inherit' }}
                >
                  {children}
                </Link>
              )}
            />
          </Text>
        </AIBanner>
      )}
      {/* Heading: Showing results for... */}
      <Stack
        // Use row layout for "All Results" and column layout for other queries
        flexDirection={querystring === '__all__' ? 'row' : 'column'}
        alignItems={querystring === '__all__' ? 'center' : 'flex-start'}
        gap={1}
      >
        <SearchResultsHeading
          as='h1'
          fontSize='md'
          whiteSpace='nowrap'
          textAlign='start'
          color='text.heading'
        >
          {querystring === '__all__'
            ? SEARCH_COPY.resultsHeader.showingAllResults
            : `${SEARCH_COPY.resultsHeader.showingResultsFor} `}
        </SearchResultsHeading>
        {/* Query string */}
        <HStack gap={1} width='100%' alignItems='center'>
          {querystring !== '__all__' && (
            <Text color='text.heading' fontSize='inherit' fontWeight='medium'>
              {querystring.replaceAll('\\', '')}
            </Text>
          )}

          {ENABLE_AUTH && (
            <BookmarkIconButton
              size='xs'
              aria-label={
                isFavorited
                  ? SEARCH_COPY.resultsHeader.removeSavedSearchAriaLabel
                  : SEARCH_COPY.resultsHeader.saveSearchAriaLabel
              }
              isFavorited={isFavorited}
              onClick={() => {
                if (!user) {
                  login();
                  return;
                }
                return isFavorited
                  ? removeSavedQuery({
                      query: querystring,
                      filters: selectedFilters,
                    })
                  : addSavedQuery({
                      query: querystring,
                      name: `${
                        querystring === '__all__'
                          ? SEARCH_COPY.resultsHeader.allResultsSearchName
                          : querystring
                      }`,
                      filters: selectedFilters,
                    });
              }}
            />
          )}
        </HStack>
      </Stack>
    </VStack>
  );
};
