import {
  Box,
  Button,
  ButtonGroup,
  Card,
  Flex,
  Heading,
  Icon,
  Separator,
  SimpleGrid,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import HOME_COPY from 'configs/content/home.json';
import type { NextPage } from 'next';
import NextLink from 'next/link';
import React, { useMemo } from 'react';
import type { IconType } from 'react-icons';
import { FaGithub, FaMagnifyingGlass, FaRegEnvelope } from 'react-icons/fa6';
import { InternalLinkButton } from 'src/components/internal-link-button';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import { Search } from 'src/components/page-container/components/search';
import { formatText, RichText } from 'src/components/rich-text';
import { useSourcesList } from 'src/hooks/api/useSourcesList';
import { SHOW_AI_ASSISTED_SEARCH } from 'src/utils/feature-flags';
import { formatConditionsOfAccess } from 'src/utils/formatting/formatConditionsOfAccess';
import {
  fetchAllFeaturedPages,
  transformFeaturedContentForCarousel,
} from 'src/views/features/helpers';
import { HeroBanner } from 'src/views/home/components/HeroBanner';
import { ImageCard } from 'src/views/home/components/ImageCard';
import {
  fetchNews,
  NewsCarousel,
} from 'src/views/home/components/NewsCarousel';
import { TableWithSearch } from 'src/views/home/components/TableWithSearch/';
import { RESOURCES_TABLE_COLUMNS } from 'src/views/home/components/TableWithSearch/columns';
import { formatDomainName } from 'src/views/home/components/TableWithSearch/helpers';
import { TOPIC_CARDS } from 'src/views/home/config/topic-cards';
import { useReadLocalStorage } from 'usehooks-ts';

import { fetchEvents, NewsOrEventsObject } from './updates';

/** Help link icons by `id` (configs/content/home.json); GitHub otherwise. */
const HELP_LINK_ICONS: Record<string, IconType> = {
  'ask-question': FaRegEnvelope,
};

/**
 * Help links the app shares, by `id`: home.json lists them by `id` alone, in
 * place, and their label and href come from global.json.
 */
const SHARED_HELP_LINKS: Record<string, { label: string; href: string }> = {
  'suggest-source': GLOBAL_COPY.suggestSource,
};

const Home: NextPage<{
  data: {
    news: NewsOrEventsObject[];
    events: NewsOrEventsObject[];
    features: NewsOrEventsObject[];
  };
  error?: { message: string };
}> = props => {
  const enableAISearch = useReadLocalStorage('enableAISearch');
  /****** Repository + Resource Catalog Data ******/
  // `useSourcesList` merges standalone resource catalogs into the metadata
  // sources list until the two data sources are consolidated on one endpoint.
  const {
    isLoading: repositoriesIsLoading,
    data: repositories,
    error: repositoriesError,
  } = useSourcesList({ refetchOnWindowFocus: false, refetchOnMount: false });

  const tableData = useMemo(
    () =>
      (repositories || []).map(item => {
        const domain = item?.genre
          ? formatDomainName(item.genre).sort((a, b) => a.localeCompare(b))
          : '';

        return {
          _id: item._id || '',
          abstract: item.abstract || '',
          name: item.name,
          conditionsOfAccess:
            formatConditionsOfAccess(item.conditionsOfAccess) || '',
          domain,
          type: item.type,
          url: item.searchURL,
        };
      }),
    [repositories],
  );

  return (
    <PageContainer meta={getPageSeoConfig('/')} overflowX='hidden'>
      {/**** Hero banner + search bar *****/}
      <HeroBanner
        title={HOME_COPY.hero.heading}
        subtitle={HOME_COPY.hero.subtitle}
      >
        <Card.Root
          w='100%'
          overflow='visible'
          bg='rgba(255, 255, 255, 0.70)'
          maxWidth='1100px'
        >
          <Card.Body overflow='visible'>
            <Stack
              flexDirection='column'
              w='100%'
              alignItems='flex-start'
              gap={{ base: 4, sm: 3 }}
              zIndex={2}
            >
              <Flex w='100%' flexDirection='column' maxWidth='1000px'>
                <Flex
                  justifyContent='space-between'
                  alignItems='center'
                  flex={1}
                  mb={1}
                  flexWrap='wrap-reverse'
                  gap={{ base: 2, md: 0 }}
                >
                  {SHOW_AI_ASSISTED_SEARCH && <Search.AIToggle />}
                  <Search.AdvancedSearchLink />
                </Flex>
                <Search.Input size='sm' />
              </Flex>
              <Box>
                <Text fontWeight='semibold' mb={1}>
                  {HOME_COPY.hero.searchSuggestions.label}
                </Text>
                <Stack flexDirection='row' flexWrap={'wrap'}>
                  {HOME_COPY.hero.searchSuggestions.queries.map(query => {
                    return (
                      <Button
                        key={query.id}
                        size='xs'
                        colorPalette='niaid'
                        asChild
                      >
                        <NextLink
                          href={{
                            pathname: `/search`,
                            query: {
                              q: query.searchTerms.join(' OR '),
                              ...(SHOW_AI_ASSISTED_SEARCH && enableAISearch
                                ? {
                                    use_ai_search: 'true',
                                  }
                                : {}),
                            },
                          }}
                        >
                          <FaMagnifyingGlass />
                          {query.title}
                        </NextLink>
                      </Button>
                    );
                  })}
                </Stack>
              </Box>
            </Stack>
          </Card.Body>
        </Card.Root>
      </HeroBanner>
      <>
        {/**** Repositories Table section *****/}
        {!repositoriesError && (
          <PageContent
            flexDirection='column'
            bg='#fff'
            mb={20}
            alignItems='center'
          >
            <VStack
              maxW='1300px'
              width='100%'
              px={{ base: 2, sm: 4 }}
              lineHeight='tall'
              gap={8}
            >
              <ImageCard
                id='getting-started-card'
                title={HOME_COPY.gettingStarted.title}
                titleAs='h2'
                size='md'
                description={HOME_COPY.gettingStarted.description}
                imageProps={HOME_COPY.gettingStarted.image}
                footer={
                  <InternalLinkButton href={HOME_COPY.gettingStarted.cta.href}>
                    {HOME_COPY.gettingStarted.cta.label}
                  </InternalLinkButton>
                }
              />

              <Box width='100%'>
                <Heading as='h2' fontSize='xl' fontWeight='semibold' mb={4}>
                  {HOME_COPY.topics.heading}
                </Heading>
                <SimpleGrid
                  columns={{ base: 1, md: 2 }}
                  gap={{ base: 6, xl: 4 }}
                >
                  {TOPIC_CARDS.map(({ id, ...card }) => (
                    <ImageCard
                      key={id}
                      size='sm'
                      css={{
                        '--card-padding': 'var(--chakra-spacing-4)',
                      }}
                      imageContainerProps={{
                        minW: { base: '100%', sm: '250px' },
                        width: { base: '100%', md: '33.33%' },
                        aspectRatio: { base: '5/3', md: '4/3' },
                        maxH: { base: '230px', lg: '250px' },
                      }}
                      {...card}
                    />
                  ))}
                </SimpleGrid>
              </Box>

              <Box width='100%'>
                <Heading as='h2' fontSize='xl' fontWeight='semibold' mb={4}>
                  {HOME_COPY.resources.heading}
                </Heading>
                <Text lineHeight='moderate'>
                  <RichText text={HOME_COPY.resources.intro} />
                </Text>
                <Flex justifyContent='flex-end' fontSize='sm' />
                <Separator my={4} />

                <TableWithSearch
                  label={HOME_COPY.resources.table.label}
                  data={tableData}
                  loading={repositoriesIsLoading}
                  columns={RESOURCES_TABLE_COLUMNS}
                  emptyState={
                    <Flex direction='column' align='center'>
                      <Text fontWeight='bold'>
                        {HOME_COPY.resources.table.emptyState.title}
                      </Text>
                      <Text color='gray.600'>
                        {HOME_COPY.resources.table.emptyState.body}
                      </Text>
                    </Flex>
                  }
                />

                <ButtonGroup
                  gap={[0, 2]}
                  flexWrap={['wrap', 'nowrap']}
                  w='100%'
                  display='flex'
                  justifyContent='flex-end'
                  mt={4}
                >
                  {HOME_COPY.resources.helpLinks.map(
                    (
                      link: {
                        id: string;
                        label?: string;
                        href?: string;
                        isExternal?: boolean;
                      },
                      index,
                    ) => {
                      const route = { ...link, ...SHARED_HELP_LINKS[link.id] };
                      const icon = HELP_LINK_ICONS[route.id] ?? FaGithub;
                      // `mailto:{{email}}` takes global.json's address.
                      const href = formatText(route.href, {
                        email: GLOBAL_COPY.contact.email,
                      });
                      // A new tab for `mailto:` would be left blank while
                      // the mail client opens.
                      const opensNewTab =
                        route.isExternal && !href.startsWith('mailto:');
                      return (
                        <Box key={route.id} w={['100%', 'unset']}>
                          <Button
                            w='100%'
                            minWidth='150px'
                            size='sm'
                            variant={index % 2 ? 'solid' : 'outline'}
                            my={[1, 2, 0]}
                            maxWidth={['unset', '250px']}
                            asChild
                          >
                            <NextLink
                              href={href}
                              target={opensNewTab ? '_blank' : '_self'}
                            >
                              <Icon as={icon} />
                              {route.label}
                            </NextLink>
                          </Button>
                        </Box>
                      );
                    },
                  )}
                </ButtonGroup>
              </Box>

              {/* NEWS */}
              {!props?.error?.message && props.data?.news && (
                <NewsCarousel
                  news={props.data.news}
                  events={props.data.events}
                  features={props.data.features}
                />
              )}
            </VStack>
          </PageContent>
        )}
      </>
    </PageContainer>
  );
};

export async function getStaticProps() {
  try {
    const features = await fetchAllFeaturedPages({
      paginate: { page: 1, pageSize: 5 },
    });

    const { news } = await fetchNews({ paginate: { page: 1, pageSize: 5 } });

    const events = await fetchEvents({ paginate: { page: 1, pageSize: 100 } })
      .then(res => ({ data: res.events, error: null }))
      .catch(err => {
        return {
          data: [],
          error: {
            message: `${err.response.status} : ${err.response.statusText}`,
            status: err.response.status,
          },
        };
      });

    return {
      props: {
        data: {
          news,
          events: events.data,
          features: transformFeaturedContentForCarousel(features),
        },
      },
    };
  } catch (err: any) {
    return {
      props: {
        data: [],
        error: {
          type: 'error',
          message: '' + err,
        },
      },
    };
  }
}

export default Home;
