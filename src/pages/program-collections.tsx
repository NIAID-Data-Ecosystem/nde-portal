import { ButtonGroup, Flex, HStack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import GLOBAL_COPY from 'configs/content/global.json';
import PROGRAM_COLLECTIONS_COPY from 'configs/content/program-collections.json';
import { GetStaticProps, NextPage } from 'next';
import React, { useEffect, useMemo, useState } from 'react';
import { Error } from 'src/components/error';
import { InternalLinkButton } from 'src/components/internal-link-button';
import { Link } from 'src/components/link';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import { formatText, pluralForm } from 'src/components/rich-text';
import {
  StyledCard,
  StyledCardDescription,
  StyledCardStack,
  StyledCardSubLabel,
} from 'src/components/table-of-contents/components/card';
import { SectionHeader } from 'src/components/table-of-contents/layouts/section-header';
import { SectionSearch } from 'src/components/table-of-contents/layouts/section-search';
import {
  Sidebar,
  SidebarItem,
} from 'src/components/table-of-contents/layouts/sidebar';
import { SHOW_PROGRAM_RESOURCE_UI } from 'src/utils/feature-flags';
import {
  fetchProgramCollections,
  getProgramCollectionResourceId,
  ProgramCollection,
} from 'src/views/program-collections/helpers';
import { queryFilterObject2String } from 'src/views/search/components/filters/utils/query-string';

const ProgramCollections: NextPage<{
  data: ProgramCollection[];
  error: Error;
}> = props => {
  const [searchValue, setSearchValue] = useState('');
  // Only fetch in the browser after hydration, so the server-rendered markup
  // matches the build-time getStaticProps data on first paint.
  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Re-fetch program collections client-side, seeding from the build-time
  // getStaticProps data so content is visible immediately while the refetch runs.
  const { data, error } = useQuery({
    queryKey: ['program-collections'],
    queryFn: () => fetchProgramCollections(150),
    placeholderData: () => props.data,
    enabled: isHydrated, // don't refetch on first render
    select: collections =>
      [...collections].sort((a, b) => {
        if (
          !a.sourceOrganization ||
          !b.sourceOrganization ||
          a.sourceOrganization.name === null ||
          b.sourceOrganization.name === null
        ) {
          return a.term.localeCompare(b.term);
        }

        return a.sourceOrganization.name.localeCompare(
          b.sourceOrganization.name,
        );
      }),
    refetchOnWindowFocus: false,
  });

  const programCollections = useMemo(() => {
    return (
      data?.filter(collection => {
        const term = collection.term.toLowerCase();
        const name = collection.sourceOrganization?.name?.toLowerCase() || '';
        const alternateNames =
          collection.sourceOrganization?.alternateName
            ?.join(' ')
            .toLowerCase() || '';
        const searchTerm = searchValue.toLowerCase();

        return (
          term.includes(searchTerm) ||
          name.includes(searchTerm) ||
          alternateNames.includes(searchTerm)
        );
      }) || []
    );
  }, [data, searchValue]);

  return (
    <PageContainer
      id='program-page'
      meta={getPageSeoConfig('/program-collections')}
      px={0}
      py={0}
    >
      <Flex>
        {error ? (
          <Error>
            <Flex flexDirection='column' justifyContent='center'>
              <Text fontWeight='light' color='gray.600' fontSize='lg'>
                {GLOBAL_COPY.status.serverError}{' '}
              </Text>
            </Flex>
          </Error>
        ) : (
          <>
            <Sidebar aria-label={PROGRAM_COLLECTIONS_COPY.sidebar.ariaLabel}>
              {data?.map(collection => {
                return (
                  <SidebarItem
                    key={collection.id}
                    label={
                      collection?.sourceOrganization?.name || collection.term
                    }
                    subLabel={collection.sourceOrganization?.alternateName?.join(
                      ', ',
                    )}
                    href={`#${collection.id}`}
                  ></SidebarItem>
                );
              })}
            </Sidebar>
            <PageContent
              id='program-page-content'
              bg='#fff'
              maxW={{ base: 'unset', lg: '1200px' }}
              justifyContent='center'
              margin='0 auto'
              px={4}
              py={4}
              mb={32}
              flex={3}
            >
              <Flex
                flexDirection='column'
                flex={1}
                pb={32}
                width='100%'
                m='0 auto'
              >
                <SectionHeader
                  title={PROGRAM_COLLECTIONS_COPY.header.heading}
                ></SectionHeader>

                {/* Search bar */}
                <Flex>
                  <SectionSearch
                    data={programCollections}
                    size='sm'
                    ariaLabel={PROGRAM_COLLECTIONS_COPY.search.ariaLabel}
                    placeholder={PROGRAM_COLLECTIONS_COPY.search.placeholder}
                    value={searchValue}
                    handleChange={e => setSearchValue(e.currentTarget.value)}
                  />
                </Flex>

                {/* Display list of program collections in cards */}
                <StyledCardStack>
                  {programCollections.map((collection, index) => {
                    const label =
                      collection?.sourceOrganization?.name || collection.term;
                    const parentOrganizations = collection.sourceOrganization
                      ?.parentOrganization
                      ? Array.isArray(
                          collection.sourceOrganization?.parentOrganization,
                        )
                        ? collection.sourceOrganization?.parentOrganization
                        : [collection.sourceOrganization?.parentOrganization]
                      : [];

                    return (
                      <StyledCard
                        key={index}
                        id={collection.id}
                        title={label}
                        subtitle={formatText(
                          pluralForm(
                            PROGRAM_COLLECTIONS_COPY.collectionCard
                              .resourceCount,
                            collection.count,
                          ),
                          { count: collection.count.toLocaleString() },
                        )}
                        renderCTA={() => {
                          if (!collection.sourceOrganization?.name) {
                            return <></>;
                          }

                          const searchButton = (
                            <InternalLinkButton
                              href={{
                                pathname: `/search`,
                                query: {
                                  q: '',
                                  filters: queryFilterObject2String({
                                    'sourceOrganization.name': [
                                      collection.sourceOrganization?.name,
                                    ],
                                  }),
                                },
                              }}
                            >
                              {formatText(
                                PROGRAM_COLLECTIONS_COPY.collectionCard
                                  .searchResources.label,
                                { name: label },
                              )}
                            </InternalLinkButton>
                          );

                          // "Learn about program" is gated behind
                          // SHOW_PROGRAM_RESOURCE_UI until approved for
                          // production.
                          if (!SHOW_PROGRAM_RESOURCE_UI) {
                            return searchButton;
                          }

                          const resourceId =
                            getProgramCollectionResourceId(collection);

                          return (
                            <ButtonGroup
                              w='100%'
                              justifyContent={{
                                base: 'center',
                                sm: 'space-between',
                              }}
                              flexWrap='wrap'
                            >
                              {/* Kept in the layout when hidden so the search
                              button stays aligned across cards. */}
                              <InternalLinkButton
                                href={{
                                  pathname: '/resources',
                                  query: { id: resourceId },
                                }}
                                variant='outline'
                                aria-label={formatText(
                                  PROGRAM_COLLECTIONS_COPY.collectionCard
                                    .learnAbout.ariaLabel,
                                  { name: label },
                                )}
                                visibility={resourceId ? 'visible' : 'hidden'}
                              >
                                {
                                  PROGRAM_COLLECTIONS_COPY.collectionCard
                                    .learnAbout.label
                                }
                              </InternalLinkButton>
                              {searchButton}
                            </ButtonGroup>
                          );
                        }}
                      >
                        <>
                          {/* Description */}
                          {collection?.sourceOrganization?.abstract && (
                            <StyledCardDescription>
                              {collection.sourceOrganization?.abstract}
                            </StyledCardDescription>
                          )}

                          {/* Parent Organization */}
                          {parentOrganizations.length > 0 && (
                            <HStack>
                              <StyledCardSubLabel key={index}>
                                {formatText(
                                  pluralForm(
                                    PROGRAM_COLLECTIONS_COPY.collectionCard
                                      .parentOrganizations,
                                    parentOrganizations.length,
                                  ),
                                  { names: parentOrganizations.join(', ') },
                                )}
                              </StyledCardSubLabel>
                            </HStack>
                          )}

                          {/* Link to program website */}
                          {collection.sourceOrganization?.url && (
                            <Link
                              href={collection.sourceOrganization?.url}
                              isExternal
                            >
                              {formatText(
                                PROGRAM_COLLECTIONS_COPY.collectionCard
                                  .websiteLink,
                                { name: label },
                              )}
                            </Link>
                          )}
                        </>
                      </StyledCard>
                    );
                  })}
                </StyledCardStack>
              </Flex>
            </PageContent>
          </>
        )}
      </Flex>
    </PageContainer>
  );
};

export const getStaticProps: GetStaticProps = async context => {
  try {
    const data = await fetchProgramCollections(150).then(collections => {
      return collections.sort((a, b) => {
        if (
          !a.sourceOrganization ||
          !b.sourceOrganization ||
          a.sourceOrganization.name === null ||
          b.sourceOrganization.name === null
        ) {
          return a.term.localeCompare(b.term);
        }

        return a.sourceOrganization.name.localeCompare(
          b.sourceOrganization.name,
        );
      });
    });

    return { props: { data, error: null } };
  } catch (error: any) {
    // Allow error to break build
    throw error;
  }
};

export default ProgramCollections;
