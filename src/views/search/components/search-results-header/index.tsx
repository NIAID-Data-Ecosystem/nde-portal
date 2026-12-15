import {
  chakra,
  Flex,
  FlexProps,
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
  const isAllResults = querystring === '__all__';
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
      {/*
        Heading: "Showing Results For:" over the search term, or "Showing All
        Results". The term is part of the h1, so the heading names the search.
        The bookmark button stays outside the h1 (inside, its label would join
        the heading's name), so the h1 is inline: the button then follows its
        last line, right after the term.
      */}
      <chakra.div>
        <SearchResultsHeading
          as='h1'
          display='inline'
          // An inline h1's own size sets the height of every line it spans,
          // so it takes the term's size (a wrapping term keeps its line
          // spacing) and the label sets its own.
          fontSize='sm'
          color='text.heading'
        >
          {/* Inline-block so its bottom margin spaces the two lines. */}
          <chakra.span
            display='inline-block'
            fontSize='md'
            whiteSpace='nowrap'
            mb={isAllResults ? undefined : 1}
          >
            {isAllResults
              ? SEARCH_COPY.resultsHeader.showingAllResults
              : `${SEARCH_COPY.resultsHeader.showingResultsFor} `}
          </chakra.span>
          {!isAllResults && (
            <>
              <br />
              {querystring.replaceAll('\\', '')}
            </>
          )}
        </SearchResultsHeading>
        {ENABLE_AUTH && (
          <BookmarkIconButton
            ml={1}
            // `middle` centres on the 14px parent's x-height, about 1.5px
            // below the centre of the heading's text; the offset makes up
            // the difference without changing the line's height.
            verticalAlign='middle'
            position='relative'
            top='-1.5px'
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
                    name: isAllResults
                      ? SEARCH_COPY.resultsHeader.allResultsSearchName
                      : querystring,
                    filters: selectedFilters,
                  });
            }}
          />
        )}
      </chakra.div>
    </VStack>
  );
};
