import { Flex, Heading, Spinner, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { useEffect } from 'react';
import { pluralForm, RichText } from 'src/components/rich-text';
import { fetchSearchResults } from 'src/utils/api';
import { FetchSearchResultsResponse } from 'src/utils/api/types';
import { formatNumber } from 'src/utils/helpers';

import { injectBioSampleScope } from '../../utils/query-helpers';

interface ResultsCountProps {
  queryString: string;
  setCount: (count: number) => void;
}

export const ResultsCount: React.FC<ResultsCountProps> = ({
  queryString,
  setCount,
}) => {
  // Rewrite any @type:Sample token to (@type:Sample AND additionalType:"BioSample")
  // so the count reflects only BioSample records, matching the scoping applied
  // by the search results page.
  const scopedQueryString = injectBioSampleScope(queryString);

  // Get total count of results based on query string.
  const { isLoading, error, data } = useQuery<
    FetchSearchResultsResponse | undefined,
    Error
  >(
    // Don't refresh everytime window is touched.
    {
      queryKey: [
        'search-results',
        {
          queryString: scopedQueryString,
        },
      ],
      queryFn: ({ signal }) => {
        if (typeof scopedQueryString !== 'string' && !scopedQueryString) {
          return;
        }

        // Forward the AbortSignal so the in-flight request is cancelled when
        // the component unmounts (e.g., after the user clicks Submit and the
        // router navigates to /search). Without this, the pending fetch
        // continues to compete for browser connections with the requests the
        // search results page fires on mount, causing the navigation to feel
        // slow.
        return fetchSearchResults(
          {
            q: scopedQueryString,
            size: 0,
          },
          signal,
        );
      },
      enabled: !!queryString,
      retry: 1,
    },
  );

  useEffect(() => {
    setCount(data?.total || 0);
  }, [data, setCount]);

  if ((!isLoading && !data) || error) {
    return <></>;
  }

  return (
    <Flex w='100%' justifyContent='flex-end'>
      {/* A count, not a heading. Styled like the `h3` it was: the heading
      recipe's color, font and default-size line height. A polite status, so
      screen readers hear the new count as terms change; busy while loading,
      so only the number is announced, not the spinner's interim text. */}
      <Text
        role='status'
        aria-busy={isLoading}
        color='text.heading'
        fontFamily='heading'
        lineHeight={[1.33, null, 1.2]}
        fontSize='md'
        fontWeight='medium'
        bg='blackAlpha.50'
        p={2}
        px={4}
      >
        <RichText
          text={pluralForm(
            ADVANCED_SEARCH_COPY.queryBuilder.resultCount,
            data?.total ?? 0,
          )}
          values={{
            count: isLoading ? (
              <Spinner
                color='primary.500'
                css={{ '--spinner-track-color': 'colors.gray.200' }}
                borderWidth='2px'
                // The space before the noun now separates them.
                ml={2}
                mr={1}
              />
            ) : (
              <Heading as='span' ml={1} fontSize='inherit' color='inherit'>
                {data?.total ? formatNumber(data.total) : 0}
              </Heading>
            ),
          }}
        />
      </Text>
    </Flex>
  );
};
