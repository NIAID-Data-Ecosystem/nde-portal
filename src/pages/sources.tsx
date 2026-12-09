import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import GLOBAL_COPY from 'configs/content/global.json';
import SOURCES_COPY from 'configs/content/sources.json';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo } from 'react';
import { Error, ErrorCTA } from 'src/components/error';
import { getQueryStatusError } from 'src/components/error/utils';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import { formatText } from 'src/components/rich-text';
import {
  Label,
  Sidebar,
  SidebarItem,
} from 'src/components/table-of-contents/layouts/sidebar';
import { fetchMetadata } from 'src/hooks/api/helpers';
import { Metadata } from 'src/hooks/api/types';
import { Source, useSourcesList } from 'src/hooks/api/useSourcesList';
import { formatDate } from 'src/utils/api/helpers';
import { USE_MERGED_SOURCES_AND_CATALOGS } from 'src/utils/feature-flags';
import { Main, NiaidBadge } from 'src/views/sources';
import { fetchSourceInformationFromGithub } from 'src/views/sources/helpers';

/** Build-time GitHub commit info, keyed by source identifier. */
interface GithubSourceInfo {
  id: string;
  name: string;
  dateCreated?: string;
}

/** Convert an identifier into a URL-safe anchor slug by replacing whitespace with dashes. */
export const formatIdentifierAsAnchorSlug = (id: string) => {
  return id.replace(/\s+/g, '-');
};

/** Build a source's anchor slug from its `_id` field. */
const getSourceAnchorSlug = (source: Source) => {
  if (!source._id) {
    console.log('Missing _id for source: ', source.name);
    return '';
  }
  return formatIdentifierAsAnchorSlug(source._id);
};

/**
 * A `Source` from `useSourcesList` enriched with page-level, presentational
 * fields: an anchor `slug` and the build-time GitHub `dateCreated`
 * ("First Released"). Resource catalogs carry neither a GitHub record nor the
 * metadata-only fields (`schema`, `numberOfRecords`, ...), so those stay
 * undefined.
 */
export type SourceDisplayItem = Source & {
  slug: string;
  firstReleased?: string | null;
  latestRelease?: string | null;
  lastCurated?: string | null;
};

interface SourcesProps {
  // Optional: build-time prefetch may be absent if the API was unreachable
  // during the static export. The client-side query recovers in that case.
  data?: {
    githubInfo: {
      data: GithubSourceInfo[];
      error: { status: number; message: string; type: string } | null;
    };
    sourceMetadata: {
      data: Metadata;
    };
  };
  children: React.ReactNode;
}
const Sources: NextPage<SourcesProps> = ({ data }) => {
  const router = useRouter();

  // Source list (repositories + resource catalogs).
  const {
    data: sources,
    isLoading,
    error: metadataError,
  } = useSourcesList(
    {
      refetchOnWindowFocus: false,
    },
    ['dateModified'],
  );

  // Build metadata (API version + last-harvested date). Shares the cached
  // ['metadata'] query with `useSourcesList`, so this adds no network request.
  const { data: meta } = useQuery({
    queryKey: ['metadata'],
    queryFn: fetchMetadata,
    placeholderData: () => data?.sourceMetadata?.data,
    select: res => ({ version: res.build_version, date: res.build_date }),
    refetchOnWindowFocus: false,
  });

  // Add anchor slugs and release/curation dates, then sort by name.
  const sourceItems = useMemo<SourceDisplayItem[]>(() => {
    const githubInfo = data?.githubInfo?.data ?? [];

    return (sources ?? [])
      .filter(
        source =>
          USE_MERGED_SOURCES_AND_CATALOGS ||
          (source.type.length === 1 && source.type[0] !== 'Resource Catalog'),
      )
      .map(source => {
        const github = githubInfo.find(item => item.name === source.name);

        const isResourceCatalogOnly =
          source.type.length === 1 && source.type[0] === 'Resource Catalog';

        const dateModified = formatDate(source.dateModified);

        return {
          ...source,
          slug: getSourceAnchorSlug(source),
          firstReleased: formatDate(github?.dateCreated),
          latestRelease: isResourceCatalogOnly ? undefined : dateModified,
          lastCurated: isResourceCatalogOnly ? dateModified : undefined,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sources, data?.githubInfo?.data]);

  // Scroll to the hash anchor on page load, if present and when data is ready.
  useEffect(() => {
    if (!isLoading && sourceItems.length > 0 && router.asPath.includes('#')) {
      const hash = router.asPath.split('#')[1];
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [isLoading, sourceItems, router.asPath]);
  return (
    <PageContainer
      id='sources-page'
      meta={getPageSeoConfig('/sources')}
      px={0}
      py={0}
    >
      <Flex>
        {metadataError ? (
          <Error>
            <Flex flexDirection='column' flex={1} alignItems='center'>
              <Text>
                {
                  getQueryStatusError(
                    metadataError as unknown as { status: string },
                  )?.message
                }
              </Text>
              <Box mt={4}>
                <ErrorCTA>
                  <Button
                    onClick={() => router.reload()}
                    variant='outline'
                    size='md'
                  >
                    {GLOBAL_COPY.actions.retry}
                  </Button>
                </ErrorCTA>
              </Box>
            </Flex>
          </Error>
        ) : (
          <></>
        )}
        {!metadataError && (
          <>
            <Sidebar aria-label={SOURCES_COPY.sidebar.ariaLabel}>
              {!isLoading &&
                sourceItems.map(source => {
                  return (
                    <SidebarItem
                      key={source.slug}
                      label={
                        <Label>
                          {source.name}
                          {/* Add tag to show source is funded by NIAID */}
                          {source.isNiaidFunded && <NiaidBadge mx={2} />}
                        </Label>
                      }
                      subLabel={
                        source.latestRelease
                          ? formatText(SOURCES_COPY.sidebar.releaseDate, {
                              label:
                                SOURCES_COPY.common.releaseDates.latestRelease,
                              date: source.latestRelease,
                            })
                          : source.lastCurated
                          ? formatText(SOURCES_COPY.sidebar.releaseDate, {
                              label:
                                SOURCES_COPY.common.releaseDates.lastCurated,
                              date: source.lastCurated,
                            })
                          : ''
                      }
                      href={`#${source.slug}`}
                    />
                  );
                })}
            </Sidebar>
            <PageContent
              width='100%'
              bg='#fff'
              flex={3}
              justifyContent='flex-start'
              margin='0 auto'
              maxW={{ base: 'unset', lg: '1200px' }}
              mb={32}
              p={4}
            >
              <Main data={sourceItems} loading={isLoading} metadata={meta} />
            </PageContent>
          </>
        )}
      </Flex>
    </PageContainer>
  );
};

export async function getStaticProps() {
  try {
    const sources = await fetchMetadata();

    const sourceData = await fetchSourceInformationFromGithub(
      Object.entries(sources.src),
    );

    return {
      props: {
        data: {
          githubInfo: {
            data: sourceData.data,
            error: sourceData.error,
          },
          sourceMetadata: {
            data: sources,
          },
        },
      },
    };
  } catch (err: any) {
    console.warn(
      `Could not prefetch source metadata at build time: ${err.message}. ` +
        `Falling back to client-side fetch.`,
    );
    return { props: {} };
  }
}

export default Sources;
