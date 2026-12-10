import {
  Box,
  Button,
  ButtonGroup,
  Flex,
  HStack,
  Icon,
  SkeletonText,
  Text,
  VStack,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import SOURCES_COPY from 'configs/content/sources.json';
import NextLink from 'next/link';
import React, { useState } from 'react';
import { FaUpRightFromSquare } from 'react-icons/fa6';
import { DetailsAccordion } from 'src/components/details-accordion';
import { InternalLinkButton } from 'src/components/internal-link-button';
import { Link } from 'src/components/link';
import { MetadataCompatibilitySourceBadge } from 'src/components/metadata-compatibility-source-badge';
import { formatText, pluralForm, RichText } from 'src/components/rich-text';
import {
  StyledCard,
  StyledCardDescription,
  StyledCardStack,
} from 'src/components/table-of-contents/components/card';
import { SectionHeader } from 'src/components/table-of-contents/layouts/section-header';
import { SectionSearch } from 'src/components/table-of-contents/layouts/section-search';
import type { SourceDisplayItem } from 'src/pages/sources';
import { formatDate } from 'src/utils/api/helpers';

import { NiaidBadge } from './niaid-badge';

const { releaseDates } = SOURCES_COPY.common;
const dateLabel = <Text as='span' fontWeight='normal' />;

interface Main {
  data?: SourceDisplayItem[];
  loading: boolean;
  metadata?: {
    version: string;
    date: string;
  } | null;
}

const Main: React.FC<Main> = ({ data, loading, metadata }) => {
  const [searchValue, setSearchValue] = useState('');

  const sources =
    data?.filter((source: { name: string }) =>
      source.name.toLowerCase().includes(searchValue.toLowerCase()),
    ) || [];

  return (
    <Box id='sources-main' mb={10} width='100%' height='100%'>
      <SectionHeader title={SOURCES_COPY.header.heading}>
        <Button asChild colorPalette='secondary' size='sm' variant='outline'>
          <NextLink
            href={GLOBAL_COPY.suggestSource.href}
            target='_blank'
            rel='noopener noreferrer'
          >
            {GLOBAL_COPY.suggestSource.label}
            <Icon as={FaUpRightFromSquare} boxSize={3} />
          </NextLink>
        </Button>
      </SectionHeader>
      <Flex justifyContent='space-between' flexWrap='wrap-reverse' mb={4}>
        <VStack minW='250px' alignItems='flex-start' m={0.5} flex={1}>
          <SkeletonText loading={loading} noOfLines={1} height={5}>
            <HStack alignItems='center' fontSize='sm' gap={1}>
              <Text fontWeight='semibold'>
                {SOURCES_COPY.buildInfo.apiVersionLabel}
              </Text>
              {metadata?.version && (
                <Link
                  href={`${process.env.NEXT_PUBLIC_API_URL}/metadata`}
                  isExternal
                >
                  {formatText(SOURCES_COPY.buildInfo.apiVersion, {
                    version: metadata.version,
                  })}
                </Link>
              )}
            </HStack>
          </SkeletonText>
          <SkeletonText loading={loading} noOfLines={1} height={5}>
            {metadata?.date && (
              <HStack fontSize='sm' gap={1}>
                <Text lineHeight='moderate' fontWeight='semibold'>
                  {SOURCES_COPY.buildInfo.lastHarvestedLabel}
                </Text>
                <Text>{formatDate(metadata?.date)}</Text>
              </HStack>
            )}
          </SkeletonText>
        </VStack>
        <SectionSearch
          data={sources}
          size='sm'
          ariaLabel={SOURCES_COPY.search.ariaLabel}
          placeholder={SOURCES_COPY.search.placeholder}
          value={searchValue}
          handleChange={e => setSearchValue(e.currentTarget.value)}
        />
      </Flex>
      <StyledCardStack>
        {sources.map((sourceObj: SourceDisplayItem) => {
          // Metadata compatibility badge. `Source` is flattened, so
          // `parentCollection`/`metadata_completeness` sit at the top level.
          // The parent is matched by `identifier` (the hook's `key` is a
          // composite string, not the raw source id `parentCollection.id`
          // references). Resource catalogs have neither field.
          const parentCollectionInfo = sourceObj?.parentCollection?.id
            ? sources.find(
                source => source.identifier === sourceObj?.parentCollection?.id,
              )
            : null;

          const metadataCompatibilityData =
            sourceObj?.metadata_completeness ||
            parentCollectionInfo?.metadata_completeness ||
            null;

          const numberOfRecords = sourceObj.numberOfRecords ?? 0;

          return (
            <StyledCard
              // Keyed by source rather than position: each card holds its
              // mapping accordion's open state, which would otherwise move to
              // a different source when the search filter shifts the list.
              key={sourceObj.slug || sourceObj.name}
              id={sourceObj.slug}
              loading={loading}
              title={sourceObj.name}
              subtitle={
                numberOfRecords > 0
                  ? formatText(
                      pluralForm(
                        SOURCES_COPY.sourceCard.resourceCount,
                        numberOfRecords,
                      ),
                      { count: numberOfRecords.toLocaleString() },
                    )
                  : ''
              }
              tags={<>{sourceObj.isNiaidFunded && <NiaidBadge />}</>}
              renderCTA={() =>
                sourceObj.searchURL ? (
                  <ButtonGroup
                    w='100%'
                    justifyContent={{ base: 'center', sm: 'space-between' }}
                    flexWrap='wrap'
                  >
                    <InternalLinkButton
                      href={{
                        pathname: '/resources',
                        query: {
                          id: sourceObj.resourceCatalogIdentifier,
                        },
                      }}
                      variant='outline'
                      aria-label={formatText(
                        SOURCES_COPY.sourceCard.learnAbout.ariaLabel,
                        { name: sourceObj.name },
                      )}
                      visibility={
                        sourceObj.resourceCatalogIdentifier
                          ? 'visible'
                          : 'hidden'
                      }
                    >
                      {SOURCES_COPY.sourceCard.learnAbout.label}
                    </InternalLinkButton>
                    <InternalLinkButton
                      href={sourceObj.searchURL}
                      aria-label={formatText(
                        SOURCES_COPY.sourceCard.searchResults.ariaLabel,
                        { name: sourceObj.name },
                      )}
                    >
                      {SOURCES_COPY.sourceCard.searchResults.label}
                    </InternalLinkButton>
                  </ButtonGroup>
                ) : (
                  <></>
                )
              }
            >
              <>
                {/* Release dates */}
                <HStack>
                  {sourceObj.latestRelease && (
                    <Text fontSize='sm' fontWeight='semibold' color='text.body'>
                      <RichText
                        text={SOURCES_COPY.sourceCard.releaseDate}
                        values={{
                          label: releaseDates.latestRelease,
                          date: sourceObj.latestRelease,
                        }}
                        components={{ date: dateLabel }}
                      />
                    </Text>
                  )}
                  {sourceObj.lastCurated && (
                    <Text fontSize='sm' fontWeight='semibold' color='text.body'>
                      <RichText
                        text={SOURCES_COPY.sourceCard.releaseDate}
                        values={{
                          label: releaseDates.lastCurated,
                          date: sourceObj.lastCurated,
                        }}
                        components={{ date: dateLabel }}
                      />
                    </Text>
                  )}
                  {sourceObj.firstReleased && (
                    <Text fontSize='sm' fontWeight='semibold' color='text.body'>
                      <RichText
                        text={SOURCES_COPY.sourceCard.releaseDate}
                        values={{
                          label: releaseDates.firstReleased,
                          date: sourceObj.firstReleased,
                        }}
                        components={{ date: dateLabel }}
                      />
                    </Text>
                  )}
                </HStack>

                {/* Description, with the link to the source's website
                inlined at the end of the text. */}
                {sourceObj?.description && (
                  <StyledCardDescription>
                    {sourceObj.url
                      ? `${sourceObj.description.trimEnd()} [${formatText(
                          SOURCES_COPY.sourceCard.visitWebsite,
                          { name: sourceObj.name },
                        )}](<${sourceObj.url}>)`
                      : sourceObj.description}
                  </StyledCardDescription>
                )}

                {/* Source Compatibility */}
                {metadataCompatibilityData && (
                  <MetadataCompatibilitySourceBadge
                    data={metadataCompatibilityData}
                    py={2}
                  />
                )}

                {/* Property transformations table */}
                {sourceObj?.schema && (
                  <DetailsAccordion
                    variant='ruled'
                    summary={
                      <Text
                        fontFamily='heading'
                        fontWeight='semibold'
                        fontSize='md'
                        color='text.heading'
                        lineHeight='moderate'
                      >
                        {formatText(SOURCES_COPY.sourceCard.mapping.summary, {
                          name: sourceObj.name,
                        })}
                      </Text>
                    }
                  >
                    <Box
                      mt={2}
                      position='relative'
                      overflowX='auto'
                      boxShadow='low'
                      borderRadius='semi'
                    >
                      <Box
                        as='table'
                        w='100%'
                        bg='#374151'
                        color='whiteAlpha.800'
                        textAlign='left'
                        fontSize='sm'
                      >
                        <Box as='thead' textTransform='uppercase' color='#fff'>
                          <tr>
                            <Box as='th' px={6} py={3}>
                              {formatText(
                                SOURCES_COPY.sourceCard.mapping.sourceProperty,
                                { name: sourceObj.name },
                              )}
                            </Box>
                            <Box as='th' px={6} py={3}>
                              {
                                SOURCES_COPY.sourceCard.mapping
                                  .ecosystemProperty
                              }
                            </Box>
                          </tr>
                        </Box>

                        <Box as='tbody' bg='#1F2937' border='gray.100'>
                          {Object.entries(sourceObj.schema).map((item, i) => {
                            return (
                              <Box
                                as='tr'
                                key={item[0]}
                                borderBottom='1px solid'
                                borderColor='gray.500'
                              >
                                {Object.entries(item).map(field => {
                                  return (
                                    <Box
                                      as='td'
                                      key={`${field[0]}-${field[1]}`}
                                      px={6}
                                      py={2}
                                    >
                                      <Text
                                        fontWeight='medium'
                                        color='#fff'
                                        wordBreak='break-word'
                                        whiteSpace='break'
                                      >
                                        {field[1]}
                                      </Text>
                                    </Box>
                                  );
                                })}
                              </Box>
                            );
                          })}
                        </Box>
                      </Box>
                    </Box>
                  </DetailsAccordion>
                )}
              </>
            </StyledCard>
          );
        })}
      </StyledCardStack>
    </Box>
  );
};

export default Main;
