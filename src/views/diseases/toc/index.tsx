import { Flex, Image, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import DISEASES_COPY from 'configs/content/diseases.json';
import GLOBAL_COPY from 'configs/content/global.json';
import { useMemo, useState } from 'react';
import { Error as ErrorContainer } from 'src/components/error';
import { InternalLinkButton } from 'src/components/internal-link-button';
import { PageContent } from 'src/components/page-container';
import { formatText } from 'src/components/rich-text';
import {
  StyledCard,
  StyledCardDescription,
  StyledCardLabel,
  StyledCardStack,
} from 'src/components/table-of-contents/components/card';
import { SectionHeader } from 'src/components/table-of-contents/layouts/section-header';
import { SectionSearch } from 'src/components/table-of-contents/layouts/section-search';
import {
  Sidebar,
  SidebarItem,
} from 'src/components/table-of-contents/layouts/sidebar';
import { fetchAllDiseasePages } from 'src/views/diseases/helpers';
import { DiseasePageProps } from 'src/views/diseases/types';

import { normalizeSearchText } from '../helpers';

export const TableOfContents = () => {
  const [searchValue, setSearchValue] = useState('');

  // Fetch all disease pages from Strapi
  const { data, isLoading, error } = useQuery<DiseasePageProps[], Error>({
    queryKey: ['diseases'],
    queryFn: fetchAllDiseasePages,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const diseasePages = useMemo(() => {
    if (!data) return [];

    const normalizedSearchTerm = normalizeSearchText(searchValue);

    return data
      .filter(page => {
        const normalizedTitle = normalizeSearchText(page.title);
        const normalizedDescription = normalizeSearchText(
          page.description || '',
        );

        return (
          normalizedTitle.includes(normalizedSearchTerm) ||
          normalizedDescription.includes(normalizedSearchTerm)
        );
      })
      .sort((a, b) =>
        a.title.localeCompare(b.title, undefined, {
          numeric: true,
        }),
      );
  }, [data, searchValue]);

  if (error) {
    return (
      <PageContent
        id='diseases-index-page'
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
          <SectionHeader title={DISEASES_COPY.index.header.heading} />
          {/* The disease page's error block, on this page's background, below its heading. */}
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
      <Sidebar aria-label={DISEASES_COPY.index.sidebar.ariaLabel}>
        {diseasePages.map(page => {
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
        id='diseases-index-page'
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
            title={DISEASES_COPY.index.header.heading}
          ></SectionHeader>

          {/* Search bar */}
          <Flex>
            <SectionSearch
              data={diseasePages}
              size='sm'
              ariaLabel={DISEASES_COPY.index.search.ariaLabel}
              placeholder={DISEASES_COPY.index.search.placeholder}
              value={searchValue}
              handleChange={e => setSearchValue(e.currentTarget.value)}
            />
          </Flex>

          {/* Display list of disease pages in cards */}
          <StyledCardStack>
            {isLoading
              ? Array.from({ length: 3 }, (_, index) => (
                  <StyledCard key={`loading-${index}`} loading={true} />
                ))
              : diseasePages.map(page => {
                  const label = page?.title;

                  return (
                    <StyledCard
                      key={page.id}
                      id={page.slug}
                      loading={isLoading}
                    >
                      {/* Description */}
                      <Stack
                        gap={{ base: 4, lg: 6, xl: 10 }}
                        flexDirection='row'
                        alignItems='unset'
                        flexWrap='wrap-reverse'
                      >
                        <Stack
                          flexDirection='column'
                          alignItems='unset'
                          minWidth={250}
                          flex={1}
                        >
                          {/* Name */}
                          <StyledCardLabel>{label}</StyledCardLabel>

                          {/* Description */}
                          {page.topicEmphasizedDescription && (
                            <Flex flex={1}>
                              <StyledCardDescription>
                                {page.topicEmphasizedDescription}
                              </StyledCardDescription>
                            </Flex>
                          )}
                        </Stack>

                        {page.image?.url && (
                          <Flex
                            minWidth={200}
                            maxWidth={{ base: 'unset', xl: '25%' }}
                            flex={1}
                            alignItems='flex-start'
                          >
                            <Image
                              borderRadius='sm'
                              width='100%'
                              height='auto'
                              src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${page.image.url}`}
                              alt={page.image.alternativeText}
                              objectFit='contain'
                            />
                          </Flex>
                        )}
                      </Stack>
                      {/* Link to program resources in the NDE */}
                      {page.query && (
                        <Flex
                          justifyContent={{ base: 'center', md: 'flex-end' }}
                          width='100%'
                        >
                          <InternalLinkButton
                            href={{
                              pathname: `/diseases/${page.slug}`,
                            }}
                          >
                            {formatText(DISEASES_COPY.index.card.cta.label, {
                              title: label,
                              ecosystemName: GLOBAL_COPY.brand.ecosystemName,
                            })}
                          </InternalLinkButton>
                        </Flex>
                      )}
                    </StyledCard>
                  );
                })}
          </StyledCardStack>
        </Flex>
      </PageContent>
    </Flex>
  );
};
