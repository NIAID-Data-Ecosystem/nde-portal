import {
  Box,
  Card,
  Collapsible,
  Flex,
  Icon,
  List,
  Separator,
  Stack,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { Link } from 'src/components/link';
import { CompletenessBadgeCircle } from 'src/components/metadata-completeness-badge/Circular';
import { Navigation } from 'src/components/resource-sections/components';
import { CardContainer } from 'src/components/resource-sections/components/card-container';
import { Route } from 'src/components/resource-sections/helpers';
import { formatText } from 'src/components/rich-text';
import { ScrollContainer } from 'src/components/scroll-container';
import { isProgramCollectionResource } from 'src/components/type-banner/helpers';
import { ResourceData } from 'src/pages/resources';
import { formatIdentifierAsAnchorSlug } from 'src/pages/sources';
import { USE_MERGED_SOURCES_AND_CATALOGS } from 'src/utils/feature-flags';
import { transformTermToId } from 'src/views/program-collections/helpers';
import { useLocalStorage } from 'usehooks-ts';

import {
  ExternalAccess,
  LinkToSourcePage,
  UsageInfo,
} from './components/external';

export const Sidebar = ({
  data,
  loading,
  sections,
}: {
  loading: boolean;
  data?: ResourceData;
  sections: Route[];
}) => {
  const [searchHistory] = useLocalStorage<string[]>('basic-searches', []);

  const [isMounted, setIsMounted] = useState(false);

  const isDataCollectionType = data?.['@type'] === 'DataCollection';

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <Flex
      flex={1}
      flexDirection='column'
      minW='350px'
      display={{ base: 'none', lg: 'block' }}
    >
      <Box className='sidebar'>
        <Card.Root
          flex={1}
          ml={[0, 0, 4]}
          my={[2, 2, 0]}
          css={{ '>*': { p: 0 } }}
          variant='elevated'
        >
          <Stack
            separator={
              <Separator
                borderColor='gray.200'
                marginTop='0!important'
                marginBottom='0!important'
              />
            }
          >
            {data && data['_meta'] && !isDataCollectionType && (
              <CompletenessBadgeCircle
                type={data['@type']}
                stats={data['_meta']}
                p={6}
              />
            )}
            {/* External links to access data, documents or dataset at the source. */}
            <ExternalAccess data={data} loading={loading} />
            <UsageInfo data={data} loading={loading} />
            {data?.['@type'] === 'ResourceCatalog' &&
              USE_MERGED_SOURCES_AND_CATALOGS &&
              (isProgramCollectionResource(data) ? (
                <LinkToSourcePage
                  href={`/program-collections#${transformTermToId(
                    data?.name || '',
                  )}`}
                  loading={loading}
                >
                  {formatText(
                    RESOURCES_COPY.sidebar.programCollectionsPageLink,
                    { name: data?.name ?? '' },
                  )}
                </LinkToSourcePage>
              ) : (
                <LinkToSourcePage
                  href={`/sources#${formatIdentifierAsAnchorSlug(
                    data?._id || '',
                  )}`}
                  loading={loading}
                >
                  {formatText(RESOURCES_COPY.sidebar.sourcesPageLink, {
                    name: data?.name ?? '',
                  })}
                </LinkToSourcePage>
              ))}
          </Stack>
        </Card.Root>

        {/* Local navigation for page */}
        {sections.length > 0 && (
          <Card.Root
            flex={1}
            ml={[0, 0, 4]}
            my={2}
            css={{
              '& >*': { p: [2, 4, 4, 6] },
            }}
            variant='elevated'
          >
            <Navigation routes={sections} />
          </Card.Root>
        )}

        {/* Search History links */}
        {isMounted && (
          <Collapsible.Root open={!!searchHistory.length}>
            <Collapsible.Content>
              <CardContainer
                heading={RESOURCES_COPY.sidebar.previousSearches.heading}
              >
                <ScrollContainer maxH={250}>
                  <List.Root as='ul' pl={0} gap={2} my={2}>
                    {searchHistory.slice(0, 3).map((search, idx) => (
                      <List.Item key={idx} lineHeight='moderate' display='flex'>
                        <Icon
                          as={FaMagnifyingGlass}
                          color='link'
                          boxSize={3}
                          m={1}
                          mr={1.5}
                          mt={1.5}
                          lineHeight='moderate'
                        />
                        <Link asChild fontSize='sm' wordBreak='break-all'>
                          <NextLink
                            href={{
                              pathname: '/search',
                              query: { q: search },
                            }}
                          >
                            {search}
                          </NextLink>
                        </Link>
                      </List.Item>
                    ))}
                  </List.Root>
                </ScrollContainer>
              </CardContainer>
            </Collapsible.Content>
          </Collapsible.Root>
        )}
      </Box>
    </Flex>
  );
};
