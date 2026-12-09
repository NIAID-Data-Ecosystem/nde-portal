import { Flex, Text } from '@chakra-ui/react';
import FEATURES_COPY from 'configs/content/features.json';
import GLOBAL_COPY from 'configs/content/global.json';
import { useMemo, useState } from 'react';
import { Error as ErrorContainer } from 'src/components/error';
import { InternalLinkButton } from 'src/components/internal-link-button';
import { PageContent } from 'src/components/page-container';
import {
  StyledCard,
  StyledCardDescription,
  StyledCardStack,
} from 'src/components/table-of-contents/components/card';
import { SectionHeader } from 'src/components/table-of-contents/layouts/section-header';
import { SectionSearch } from 'src/components/table-of-contents/layouts/section-search';
import {
  Sidebar,
  SidebarItem,
} from 'src/components/table-of-contents/layouts/sidebar';

import { FeaturedPageProps } from '../types';

export const TableOfContents = ({
  data,
  loading = false,
  error,
}: {
  data?: FeaturedPageProps[];
  loading?: boolean;
  error?: Error | null;
}) => {
  const [searchValue, setSearchValue] = useState('');

  const sortedPages = useMemo(() => {
    return (
      data
        ?.filter(page => {
          const title = page.title.toLowerCase();
          const description = page.abstract?.toLowerCase() || '';
          const searchTerm = searchValue.toLowerCase();

          return title.includes(searchTerm) || description.includes(searchTerm);
        })
        .sort((a, b) =>
          a.title.localeCompare(b.title, undefined, {
            numeric: true,
          }),
        ) || []
    );
  }, [data, searchValue]);

  if (error) {
    return (
      <PageContent
        id='featured-index-page'
        bg='#fff'
        width='100%'
        maxW={{ base: 'unset', lg: '1200px' }}
        justifyContent='center'
        margin='0 auto'
        px={4}
        py={4}
        mb={32}
        flex={3}
      >
        <Flex flexDirection='column' flex={1} pb={32} width='100%' m='0 auto'>
          <SectionHeader title={FEATURES_COPY.index.header.heading} />
          {/* The shared error block, on this page's background, below its heading. */}
          <ErrorContainer bg='transparent' minH='unset' flex='none'>
            <Flex flexDirection='column' justifyContent='center'>
              <Text fontWeight='light' color='gray.600' fontSize='lg'>
                {GLOBAL_COPY.status.serverError}
              </Text>
            </Flex>
          </ErrorContainer>
        </Flex>
      </PageContent>
    );
  }

  return (
    <Flex>
      <Sidebar aria-label={FEATURES_COPY.index.sidebar.ariaLabel}>
        {data?.map(page => {
          return (
            <SidebarItem
              key={page.id}
              label={page?.title}
              href={`#${page.slug}`}
            />
          );
        })}
      </Sidebar>
      <PageContent
        id='featured-index-page'
        bg='#fff'
        maxW={{ base: 'unset', lg: '1200px' }}
        justifyContent='center'
        margin='0 auto'
        px={4}
        py={4}
        mb={32}
        flex={3}
      >
        <Flex flexDirection='column' flex={1} pb={32} width='100%' m='0 auto'>
          <SectionHeader
            title={FEATURES_COPY.index.header.heading}
          ></SectionHeader>

          {/* Search bar */}
          <Flex>
            <SectionSearch
              data={sortedPages}
              size='sm'
              ariaLabel={FEATURES_COPY.index.search.ariaLabel}
              placeholder={FEATURES_COPY.index.search.placeholder}
              value={searchValue}
              handleChange={e => setSearchValue(e.currentTarget.value)}
            />
          </Flex>

          {/* Display list of featured pages in cards */}
          <StyledCardStack>
            {loading &&
              Array.from({ length: 3 }, (_, index) => (
                <StyledCard key={`loading-${index}`} loading />
              ))}
            {sortedPages.map(page => {
              const label = page?.title;
              const imageUrl = page?.thumbnail?.url.startsWith('/')
                ? `${process.env.NEXT_PUBLIC_STRAPI_API_URL}${page.thumbnail.url}`
                : page?.thumbnail?.url;

              return (
                <StyledCard
                  key={page.id}
                  id={page.slug}
                  loading={loading}
                  title={label}
                  thumbnail={
                    imageUrl
                      ? {
                          url: imageUrl,
                          alternativeText:
                            page?.thumbnail?.alternativeText || '',
                        }
                      : null
                  }
                  renderCTA={() =>
                    page.slug ? (
                      <InternalLinkButton
                        href={{
                          pathname: `/features/${page.slug}`,
                        }}
                      >
                        {page.title}
                      </InternalLinkButton>
                    ) : (
                      <></>
                    )
                  }
                >
                  <>
                    {/* Description */}
                    {page.abstract && (
                      <Flex flex={1}>
                        <StyledCardDescription>
                          {page.abstract}
                        </StyledCardDescription>
                      </Flex>
                    )}
                  </>
                </StyledCard>
              );
            })}
          </StyledCardStack>
        </Flex>
      </PageContent>
    </Flex>
  );
};
